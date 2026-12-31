import test from 'node:test'
import assert from 'node:assert/strict'
import {runPairs} from './run.mjs'
import {summarize} from './compare.mjs'

const sample = runPairs([9, 47, 73])
const planners = report => report.pairs.find(p => p.left === 'experienced' && p.right === 'expert')

test('a shorter victory can cost HP on either side, with per-seed signed differences', () => {
  const report = summarize(sample, {details: true})
  const pair = planners(report)
  assert.deepEqual(pair.deltas, [
    {seed: 9, turns: -1, teamHp: -11, survivors: 0},
    {seed: 47, turns: 2, teamHp: -13, survivors: 0},
    {seed: 73, turns: 1, teamHp: 18, survivors: 0}
  ])
  assert.deepEqual(pair.shorterHp, [2, 0, 1])
  assert.equal(report.strategies.experienced.medianTurns, 5)
  assert.equal(summarize(sample.slice(0, 2)).strategies.experienced.medianTurns, 4.5)
  assert.deepEqual(summarize(sample), summarize(sample.toReversed()))
  assert.ok(!('deltas' in planners(summarize(sample))))
})

test('incomplete runs stay separate and a quick loss or draw is never a faster win', () => {
  const rows = structuredClone(sample)
  Object.assign(rows[0].expert, {outcome: 'loss', life: [0, 0, 0], turns: 1})
  Object.assign(rows[1].expert, {outcome: 'draw', life: [0, 0, 0], turns: 2})
  rows[2].expert.outcome = 'incomplete'
  const report = summarize(rows)
  const e = report.strategies.expert
  assert.deepEqual(e.outcomes, {win: 0, loss: 1, draw: 1, incomplete: 1})
  assert.deepEqual([e.completed, e.histogram, e.allAlive], [2, {1: 1, 2: 1}, 0])
  const p = planners(report)
  assert.deepEqual([p.bothWon, p.excluded, p.meanTurnDelta, p.meanHpDelta], [0, 3, null, null])
  assert.deepEqual(p.shorterHp, [0, 0, 0])
  const empty = summarize(rows.slice(2)).strategies.expert
  assert.deepEqual([empty.completed, empty.meanTurns, empty.medianTurns, empty.meanTeamHp], [0, null, null, null])
})

test('equal duration has no faster side and zero HP counts as a fallen hero', () => {
  const [row] = structuredClone(sample)
  Object.assign(row.expert, {turns: row.experienced.turns, life: [30, 0, 0]})
  const report = summarize([row])
  const p = planners(report)
  assert.deepEqual([p.shorterHp, p.survivors, p.joint[1]], [[0, 0, 0], [1, 0, 0], [1, 0, 0]])
  assert.deepEqual(report.strategies.expert.alive, {aegis: 1, chronos: 0, ember: 0})
  assert.equal(report.strategies.expert.allAlive, 0)
})

test('reject duplicate deals, mismatched runs and invalid measurements', () => {
  assert.throws(() => summarize([]), /Empty/)
  assert.throws(() => summarize([...sample, sample[0]]), /Duplicate seed 9/)
  for (const change of [
    p => delete p.expert, p => p.expert.record.seed++, p => p.expert.hand.reverse(),
    p => p.expert.version = 'other', p => p.expert.record.rules = 'other',
    p => p.expert.record.rescue = 'other', p => p.expert.turns = 0,
    p => p.expert.life[1] = -1, p => p.expert.life[0] = 49, p => p.expert.life.pop()
  ]) {
    const row = structuredClone(sample[0])
    change(row)
    assert.throws(() => summarize([row]), /expert on seed 9/)
  }
})
