import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, readFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {parts, planRange} from '../b8-batches/batches.mjs'
import {openMeasurement} from '../b8-batches/checkpoints.mjs'
import {readUsage} from '../b8-card-usage/batch-usage.mjs'
import {checkUsage, compareTiming, readTiming, resumeTiming} from './compare-timing.mjs'

function config(t, first, last, size) {
  const directory = mkdtempSync(join(tmpdir(), 'b8-t3-'))
  t.after(() => rmSync(directory, {recursive: true, force: true}))
  return {directory, id: 'timing-test', plan: planRange(first, last, size)}
}

const sum = bins => Object.values(bins).reduce((a, b) => a + b, 0)
function checkCounts(report) {
  const strategies = Object.values(report.strategies)
  assert.equal(strategies.length, 6)
  assert.equal(report.fights, report.deals * 6)
  assert.equal(report.decisions, report.cardUses + report.ultimateUses + report.ends)
  for (const s of strategies) {
    assert.equal(s.fights, report.deals)
    assert.equal(sum(s.outcomes), s.fights)
    assert.equal(sum(s.categories), s.fights)
    const {uncharged, noOpportunity, immediate, delayed} = s.categories
    assert.equal(sum(s.chargedByTurn), s.fights - uncharged)
    assert.equal(sum(s.firstOpportunityByTurn), s.fights - uncharged - noOpportunity)
    assert.ok(s.firstWithCard <= sum(s.firstOpportunityByTurn))
    assert.equal(s.ultimateUses, immediate + delayed)
    assert.equal(sum(s.usesByHero), s.ultimateUses)
    assert.equal(sum(s.usesByTurn), s.ultimateUses)
    for (const [id, turns] of Object.entries(s.turnsByHero)) assert.equal(sum(turns), s.usesByHero[id])
    for (const [field, bins] of Object.entries(s.intervals)) {
      assert.equal(sum(bins), field.startsWith('wait') ? sum(s.firstOpportunityByTurn) : s.ultimateUses)
    }
    const {denominator, charged, possible, chargedOnFinalAction} = s.second
    assert.equal(denominator, s.ultimateUses)
    assert.ok(possible + chargedOnFinalAction <= charged && charged <= denominator)
    assert.equal(s.second.chargeRate, denominator ? charged / denominator : null)
    assert.equal(s.second.opportunityRate, denominator ? possible / denominator : null)
  }
}

test('deal 47 counts the six strategies once, never the separate control run', t => {
  const report = resumeTiming(config(t, 47, 47, 7))
  checkCounts(report)
  assert.deepEqual([report.deals, report.fights, report.decisions, report.ultimateUses], [1, 6, 158, 5])
  const {beginner, expert, experienced} = report.strategies
  assert.equal(beginner.categories.unused, 1)
  assert.equal(beginner.firstWithCard, 1)
  assert.deepEqual(beginner.medians, {
    waitDecisions: 0, waitTurns: 0, delayDecisions: null, delayTurns: null, remainingTurns: null
  })
  assert.equal(beginner.second.denominator, 0)
  assert.equal(beginner.second.chargeRate, null)
  assert.equal(beginner.second.opportunityRate, null)
  assert.deepEqual(expert.turnsByHero.ember, {2: 1})
  assert.deepEqual(expert.second.chargedByTurn, {4: 1})
  assert.deepEqual(expert.second.firstOpportunityByTurn, {5: 1})
  assert.equal(expert.medians.remainingTurns, 4)
  assert.equal(experienced.medians.delayDecisions, 2)
  assert.equal(experienced.medians.delayTurns, 0)
})

test('unequal parts use individual ranks, including zeros and fractional medians', t => {
  const report = resumeTiming(config(t, 1, 4, 3))
  checkCounts(report)
  const {attacker, experienced} = report.strategies
  assert.deepEqual(attacker.categories, {uncharged: 0, noOpportunity: 0, unused: 0, immediate: 2, delayed: 2})
  assert.deepEqual(attacker.intervals.delayDecisions, {0: 2, 3: 2})
  assert.deepEqual(attacker.medians, {
    waitDecisions: 0.5, waitTurns: 0.5, delayDecisions: 1.5, delayTurns: 0.5, remainingTurns: 3
  })
  assert.deepEqual(attacker.turnsByHero.chronos, {2: 2, 3: 2})
  assert.deepEqual(attacker.second.firstOpportunityByTurn, {4: 2, 5: 1})
  assert.equal(attacker.second.opportunityRate, 0.75)
  assert.equal(experienced.second.chargedOnFinalAction, 1)
  assert.equal(experienced.second.possible, 3)
})

test('restart from a partial D2 run, reverse, reuse and compare with a fresh run', t => {
  const c = config(t, 10_001, 10_016, 7)
  const [first, middle, last] = [...parts(c.plan)]
  const {value} = openMeasurement(c).resume().next()
  assert.deepEqual(value.part, first)
  assert.equal(value.reused, false)
  const file = join(c.directory, 'part-10001-10007.json')
  const saved = readFileSync(file)
  assert.throws(() => readTiming(c), /Missing saved part 10008\.\.10014/)
  assert.equal(openMeasurement(c).load(middle), null)
  const resumed = resumeTiming(c, {reverse: true})
  checkCounts(resumed)
  assert.deepEqual(readFileSync(file), saved)
  assert.ok([...openMeasurement(c).resume()].every(chunk => chunk.reused))
  assert.deepEqual(readTiming(c), resumed)
  assert.deepEqual(readTiming(c, [middle, last, first]), resumed)
  assert.deepEqual(resumeTiming(config(t, 10_001, 10_016, 7)), resumed)
  assert.throws(() => readTiming(c, [last, first]), /Missing part 10008\.\.10014/)
  assert.throws(() => readTiming(c, [middle, middle, last]), /Duplicate part/)
})

test('the denominator includes uses even when the cap was missed or reached on a finisher', t => {
  const {strategies} = resumeTiming(config(t, 10, 13, 7))
  const {second} = strategies.expert
  assert.equal(second.denominator, 4)
  assert.ok(second.charged < 4)
  assert.ok(second.chargedOnFinalAction > 0)
  assert.ok(second.possible < second.charged)
  assert.equal(second.opportunityRate, second.possible / 4)
})

test('U2/U3 checks reject changed totals or hero counts and samples cannot share a directory', t => {
  const c = config(t, 1, 2, 7)
  assert.throws(() => compareTiming(c.directory, c.directory + '/.'), /separate/)
  const report = resumeTiming(c)
  const usage = readUsage(c)
  assert.throws(() => checkUsage(report, {...usage, decisions: usage.decisions + 1}), /decisions/)
  usage.strategies.expert.ultimates.ember.uses++
  assert.throws(() => checkUsage(report, usage), /expert/)
})
