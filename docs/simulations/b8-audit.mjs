// Fixed B8.2a acceptance sample. Rebuild results directly in v21. The oracle
// consumes only decisions, never B7 states, final HP or B8 scoring functions.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {action, context, dealt, outcome} from '../../v2/live/combat.mjs'
import {experiment} from './b8/run.mjs'
import {summarize} from './b8/compare.mjs'

const ids = ['beginner', 'attacker', 'defender', 'average', 'experienced', 'expert']
const versions = ['B8.1a/1', 'B8.1a/1', 'B8.1b/1', 'B8.1b/1', 'B8.1c/1', 'B8.1c/1']
const sum = xs => xs.reduce((a, b) => a + b, 0)
const average = xs => sum(xs) / xs.length

function replay(row, seed, id) {
  const label = id + ' / ' + seed
  const {record} = row
  assert.equal(row.version, versions[ids.indexOf(id)], label)
  assert.deepEqual([row.strategy, record.seed, record.rescue, record.rules],
    [id, seed, 'elixir', 'B7.1a/hydra/v21/1'], label)
  const run = dealt(seed, 'Elixir')
  const ctx = context(run)
  let state = run.s
  assert.deepEqual(state.hand, row.hand, label)
  for (const [index, [key, aim]] of record.moves.entries()) {
    const next = action(ctx, state, key, aim)
    assert.ok(next, label + ' / ' + (index + 1))
    state = next.after
  }
  assert.deepEqual([row.outcome, row.turns, row.life, row.boss],
    [outcome(state), state.turn, state.life, state.boss], label)
  assert.equal(outcome(state), 'win', label)
  assert.ok(state.life.every(hp => hp > 0), label)
  return {turns: state.turn, hp: sum(state.life), moves: record.moves.length}
}

export function auditHydra({checks, batch}, report) {
  assert.deepEqual(checks.map(p => p.seed), [1, 7, 47, 104, 1027, 1028])
  assert.deepEqual(batch.map(p => p.seed), Array.from({length: 100}, (_, i) => i + 1))
  assert.equal(report.deals, batch.length)
  assert.deepEqual(Object.keys(report.strategies).sort(), ids.toSorted())
  const results = {}
  let actions = 0, controlActions = 0
  for (const id of ids) {
    for (const p of checks) controlActions += replay(p[id], p.seed, id).moves
    const rows = batch.map(p => replay(p[id], p.seed, id))
    results[id] = rows
    actions += sum(rows.map(r => r.moves))
    const times = rows.map(r => r.turns).sort((a, b) => a - b)
    const stats = report.strategies[id]
    assert.deepEqual(stats.outcomes, {win: 100, loss: 0, draw: 0, incomplete: 0}, id)
    assert.deepEqual([stats.meanTurns, stats.medianTurns, stats.meanTeamHp, stats.allAlive],
      [average(times), (times[49] + times[50]) / 2, average(rows.map(r => r.hp)), 100], id)
    const histogram = Object.fromEntries([...new Set(times)].map(t => [t, times.filter(n => n === t).length]))
    assert.deepEqual(stats.histogram, histogram, id)
  }

  // Orient each comparison by its faster team, independently of matrix indices.
  const shorterHp = [0, 0, 0]
  let ties = 0
  assert.equal(report.pairs.length, 15)
  for (const [i, left] of ids.entries()) {
    for (const right of ids.slice(i + 1)) {
      const pair = report.pairs.find(p => p.left === left && p.right === right)
      assert.ok(pair, left + ' / ' + right)
      assert.deepEqual([pair.bothWon, pair.excluded], [100, 0])
      const counts = [0, 0, 0]
      const deltas = batch.map(({seed}, n) => {
        const a = results[left][n], b = results[right][n]
        if (a.turns === b.turns) ties++
        else {
          const [fast, slow] = a.turns < b.turns ? [a, b] : [b, a]
          const bin = fast.hp < slow.hp ? 0 : fast.hp === slow.hp ? 1 : 2
          counts[bin]++
          shorterHp[bin]++
        }
        return {seed, turns: b.turns - a.turns, teamHp: b.hp - a.hp, survivors: 0}
      })
      assert.deepEqual(pair.deltas, deltas, left + ' / ' + right)
      assert.deepEqual(pair.shorterHp, counts, left + ' / ' + right)
    }
  }
  assert.deepEqual(report.shorterHp, shorterHp)
  return {controls: checks.length * ids.length, controlActions, fights: batch.length * ids.length,
    actions, comparisons: ties + sum(shorterHp), ties, shorterHp}
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const sample = JSON.parse(JSON.stringify(experiment()))
  console.log(JSON.stringify(auditHydra(sample, summarize(sample.batch, {details: true}))))
}
