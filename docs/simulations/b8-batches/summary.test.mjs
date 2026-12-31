import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {counts, experiment, runPairs} from '../b8/run.mjs'
import {summarize} from '../b8/compare.mjs'
import {parts, planRange} from './batches.mjs'
import {openMeasurement} from './checkpoints.mjs'
import {referenceRun, summarizeParts} from './summary.mjs'

function temp(t) {
  const directory = mkdtempSync(join(tmpdir(), 'b8-d3-test-'))
  t.after(() => rmSync(directory, {recursive: true, force: true}))
  return directory
}

const small = planRange(45, 49, 3)
const sample = runPairs([45, 46, 47, 48, 49])
const split = rows => [...parts(small)].map(part => ({
  part, rows: rows.slice(part.first - small.first, part.last - small.first + 1)
}))

test('unequal parts use integer totals, not averages of means or medians', () => {
  const rows = structuredClone(sample)
  for (const [i, row] of rows.entries()) {
    row.beginner.turns = [4, 4, 4, 7, 9][i]
    row.beginner.life = i < 3 ? [10, 0, 0] : [10, 20, 20]
    row.expert.turns = [1, 2, 8, 9, 10][i]
  }
  rows[4].expert.outcome = 'incomplete'
  const result = summarizeParts(small, split(rows).reverse())
  assert.deepEqual(result, summarize(rows))
  const {beginner, expert} = result.strategies
  assert.deepEqual([beginner.meanTurns, beginner.medianTurns, beginner.meanTeamHp], [5.6, 4, 26])
  assert.deepEqual(beginner.alive, {aegis: 5, chronos: 2, ember: 2})
  assert.equal(expert.medianTurns, 5)
})

test('a loss, draw and incomplete run affect different denominators, including zero wins', () => {
  const rows = structuredClone(sample)
  for (const row of rows) row.expert.outcome = 'incomplete'
  for (const [i, outcome] of ['loss', 'draw', 'incomplete'].entries()) {
    Object.assign(rows[i].attacker, {outcome, life: [0, 0, 0], turns: 1})
  }
  rows[3].average.outcome = 'loss'
  const result = summarizeParts(small, split(rows))
  assert.deepEqual(result, summarize(rows))
  const {attacker, expert} = result.strategies
  assert.deepEqual(attacker.outcomes, {win: 2, loss: 1, draw: 1, incomplete: 1})
  assert.equal(attacker.completed, 4)
  assert.deepEqual([expert.completed, expert.meanTeamHp, expert.meanTurns, expert.medianTurns],
    [0, null, null, null])
  const p = result.pairs.find(p => p.left === 'attacker' && p.right === 'average')
  assert.deepEqual([p.bothWon, p.excluded], [1, 4])
  for (const pair of result.pairs.filter(p => p.right === 'expert')) {
    assert.deepEqual([pair.bothWon, pair.excluded, pair.meanTurnDelta, pair.meanHpDelta],
      [0, 5, null, null])
    assert.deepEqual(pair.shorterHp, [0, 0, 0])
  }
})

test('reject gaps, duplicates, mislabelled rows and invalid outcomes before returning a report', () => {
  const [a, b] = split(sample)
  assert.throws(() => summarizeParts(small, [b]), /Missing part/)
  assert.throws(() => summarizeParts(small, [a, b, b]), /Duplicate part/)
  assert.throws(() => summarizeParts(small, [a, {...b, rows: []}]), /Wrong row count/)
  assert.throws(() => summarizeParts(small, [a, {...b, rows: b.rows.toReversed()}]), /Expected seed 48/)
  const invalid = structuredClone(a)
  invalid.rows[0].average.outcome = 'unknown'
  assert.throws(() => summarizeParts(small, [invalid, b]), /average on seed 45/)
  invalid.rows[0].average.outcome = 'win'
  invalid.rows[0].average.life[0] = -1
  assert.throws(() => summarizeParts(small, [invalid, b]), /Invalid result/)
})

test('one-pass consumption works even if each previous part is released', () => {
  const expected = summarize(sample)
  function* stream() {
    for (const chunk of split(structuredClone(sample))) {
      yield chunk
      for (const row of chunk.rows) row.beginner.life.fill(0)
      chunk.rows.length = 0
    }
  }
  assert.deepEqual(summarizeParts(small, stream()), expected)
})

test('a damaged stored part stops the summary instead of reducing the denominator', t => {
  const config = {directory: temp(t), id: 'damaged', plan: small}
  const store = openMeasurement(config)
  for (const {part, rows} of split(sample)) store.save(part, rows)
  writeFileSync(join(config.directory, 'part-48-49.json'), '{"data":')
  assert.throws(() => summarizeParts(small, openMeasurement(config).resume()), /Invalid JSON.*48-49/)
})

test('100 deals match every B8 field, fresh and after a process stops mid-summary', t => {
  // Only the test oracle holds the full reference batch in memory.
  const {checks, batch} = experiment()
  const expected = summarize(batch)
  const fresh = referenceRun(temp(t))
  assert.deepEqual(checks.map(p => p.seed), [1, 7, 47, 104, 1027, 1028])
  assert.deepEqual(fresh, {checks: counts(checks), batch: expected})
  assert.equal(Object.values(fresh.checks).reduce((n, r) => n + r.win, 0), 36)
  assert.equal(Object.values(fresh.batch.strategies).reduce((n, r) => n + r.completed, 0), 600)
  assert.equal(fresh.batch.pairs.length, 15)
  assert.equal(fresh.batch.pairs.reduce((n, p) => n + p.bothWon, 0), 1500)
  assert.equal(fresh.batch.pairs.reduce((n, p) => n + p.turns[1], 0), 315)
  assert.deepEqual(fresh.batch.shorterHp, [371, 29, 785])

  const config = {directory: temp(t), id: 'resume', plan: planRange(1, 100, 37)}
  const script = `
    import {openMeasurement} from './checkpoints.mjs'
    import {summarizeParts} from './summary.mjs'
    const store = openMeasurement(${JSON.stringify(config)})
    function* stopAfterFirst() {
      for (const chunk of store.resume()) {
        yield chunk
        process.exit(77)
      }
    }
    summarizeParts(store.plan, stopAfterFirst())
  `
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', script],
    {cwd: import.meta.dirname, encoding: 'utf8', timeout: 60_000})
  assert.equal(child.status, 77, child.stderr)
  const store = openMeasurement(config)
  const seen = []
  function* restored(reverse) {
    for (const chunk of store.resume({reverse})) {
      seen.push([chunk.part.first, chunk.reused])
      yield chunk
    }
  }
  assert.deepEqual(summarizeParts(store.plan, restored(true)), expected)
  assert.deepEqual(seen, [[75, false], [38, false], [1, true]])
  seen.length = 0
  assert.deepEqual(summarizeParts(store.plan, restored(false)), expected)
  assert.deepEqual(seen, [[1, true], [38, true], [75, true]])
})
