import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {players, runFight} from '../b8/run.mjs'
import {openMeasurement} from '../b8-batches/checkpoints.mjs'
import {parts, planRange, runPart} from '../b8-batches/batches.mjs'
import {readUsage, resumeUsage, controlUsage} from './batch-usage.mjs'

function config(t, plan) {
  const directory = mkdtempSync(join(tmpdir(), 'b8-u2-test-'))
  t.after(() => rmSync(directory, {recursive: true, force: true}))
  return {directory, id: 'test-usage', plan}
}

const sum = values => values.reduce((a, b) => a + b, 0)
const overview = r => [r.deals, r.fights, r.decisions, r.cardUses, r.ultimateUses, r.ends]

function verifyTotals(report) {
  const strategies = Object.values(report.strategies)
  assert.equal(strategies.length, 6)
  assert.equal(report.fights, 6 * report.deals)
  assert.equal(report.decisions, report.cardUses + report.ultimateUses + report.ends)
  for (const field of ['decisions', 'cardUses', 'ultimateUses', 'fights']) {
    assert.equal(report[field], sum(strategies.map(s => s[field])))
  }
  assert.equal(report.ends, sum(strategies.map(s => s.ends.total)))
  for (const s of strategies) {
    assert.equal(s.fights, report.deals)
    assert.equal(sum(Object.values(s.outcomes)), s.fights)
    assert.equal(s.ends.total, s.ends.withEnergyAndMove + s.ends.withEnergyNoMove + s.ends.noEnergy)
    assert.equal(s.decisions, s.cardUses + s.ultimateUses + s.ends.total)
    assert.equal(sum(Object.values(s.validationTargets)), s.cards['aegis-validacia'].uses)
    const cards = Object.values(s.cards), ultimates = Object.values(s.ultimates)
    assert.equal(cards.length, 9)
    assert.equal(ultimates.length, 3)
    assert.equal(s.cardUses, sum(cards.map(c => c.uses)))
    assert.equal(s.ultimateUses, sum(ultimates.map(u => u.uses)))
    assert.ok(s.ultimateUses <= s.fights)
    for (const c of cards) {
      assert.ok(c.playedTurns <= c.opportunityTurns && c.opportunityTurns <= c.handTurns)
      assert.ok(c.handTurns <= s.turns && c.playedTurns <= c.uses)
      assert.equal(c.usageRate, c.opportunityTurns ? c.playedTurns / c.opportunityTurns : null)
    }
    for (const u of ultimates) {
      assert.ok(u.uses <= u.opportunityFights && u.opportunityFights <= s.fights)
      assert.ok(u.opportunityFights <= u.opportunityTurns && u.opportunityTurns <= s.turns)
      assert.equal(u.usageRate, u.opportunityTurns ? u.uses / u.opportunityTurns : null)
    }
  }
}

test('six control deals stay independent of the batch, including seeds 1, 7 and 47', () => {
  const checks = controlUsage()
  verifyTotals(checks)
  assert.deepEqual(overview(checks), [6, 36, 889, 662, 30, 197])
  assert.equal(checks.strategies.expert.ultimates.ember.uses, 5)
})

test('100 deals match after interruption, reversal, changes of size and repeated reads', t => {
  const small = config(t, planRange(1, 100, 7))
  const large = config(t, planRange(1, 100, 37))
  const a = resumeUsage(small)
  verifyTotals(a)
  assert.deepEqual(overview(a), [100, 600, 13301, 9858, 500, 2943])
  assert.deepEqual([...parts(small.plan)].at(-1), {first: 99, last: 100})
  assert.deepEqual([...parts(large.plan)].at(-1), {first: 75, last: 100})
  assert.deepEqual(readUsage(small, parts(small.plan, {reverse: true})), a)
  const interrupted = openMeasurement(large).resume()
  assert.deepEqual(interrupted.next().value.part, {first: 1, last: 37})
  interrupted.return()
  assert.throws(() => readUsage(large), /Missing saved part 38\.\.74/)
  assert.deepEqual(resumeUsage(large, {reverse: true}), a)
  assert.deepEqual(readUsage(large), a)
  assert.deepEqual(resumeUsage(large), a)
  for (const s of Object.values(a.strategies)) {
    assert.deepEqual(s.outcomes, {win: 100, loss: 0, draw: 0})
    assert.equal(s.ends.withEnergyAndMove, 0)
  }
  // These are ratios of integer totals, not means of part rates.
  const {expert, beginner} = a.strategies
  assert.equal(expert.cards['aegis-zaloha'].usageRate, 32 / 240)
  assert.equal(expert.ultimates.ember.usageRate, 50 / 101)
  assert.deepEqual(beginner.ultimates.aegis, {
    opportunityFights: 100, opportunityTurns: 656, uses: 0, usageRate: 0
  })
})

test('a valid synthetic defeat counts separately and no ultimate opportunity gives null', t => {
  const cfg = config(t, planRange(47, 47, 1))
  const [part] = parts(cfg.plan)
  const rows = runPart(cfg.plan, part)
  const player = players.find(p => p.id === 'beginner')
  rows[0].beginner = runFight(47, {...player, choose: () => ['end', 0]})
  openMeasurement(cfg).save(part, rows)
  const result = readUsage(cfg)
  verifyTotals(result)
  const {beginner, expert} = result.strategies
  assert.deepEqual(beginner.outcomes, {win: 0, loss: 1, draw: 0})
  assert.deepEqual(expert.outcomes, {win: 1, loss: 0, draw: 0})
  assert.equal(beginner.ends.withEnergyAndMove, 10)
  assert.equal(beginner.ultimates.ember.usageRate, null)
  assert.equal(beginner.cards['chrono-rez'].usageRate, 0)
})

test('strict reads reject missing, overlapping, duplicate, foreign or damaged parts', t => {
  const cfg = config(t, planRange(45, 49, 2))
  const [a, b, c] = parts(cfg.plan)
  const store = openMeasurement(cfg)
  store.save(a, runPart(cfg.plan, a))
  store.save(c, runPart(cfg.plan, c))
  assert.throws(() => readUsage(cfg), /Missing saved part 47\.\.48/)
  assert.equal(store.load(b), null)
  store.save(b, runPart(cfg.plan, b))
  const expected = readUsage(cfg)
  assert.deepEqual(readUsage(cfg, [b, a, c]), expected)
  assert.throws(() => readUsage(cfg, [a, c]), /Missing part/)
  assert.throws(() => readUsage(cfg, [a, b, b, c]), /Duplicate part/)
  assert.throws(() => readUsage(cfg, [a, {first: 46, last: 48}, c]), /Overlapping/)
  assert.throws(() => readUsage(cfg, [{first: 44, last: 45}]), /Outside plan/)
  assert.throws(() => readUsage({...cfg, plan: planRange(45, 51, 2)}), /Expected part 49\.\.50/)
  assert.throws(() => readUsage({...cfg, plan: planRange(43, 49, 2)}), /Mismatched plan/)
  assert.throws(() => readUsage({...cfg, id: 'wrong'}), /Mismatched id/)
  writeFileSync(join(cfg.directory, 'part-47-48.json'), '{"data":')
  assert.throws(() => readUsage(cfg), /Invalid JSON.*47-48/)
  assert.throws(() => resumeUsage(cfg), /Invalid JSON.*47-48/)
})
