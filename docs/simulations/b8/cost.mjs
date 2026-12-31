// Run separately from the tests. Keep wall time out of replayable records.
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'
import {controls, deals, runPairs} from './run.mjs'
import {experienced, expert} from './planning.mjs'

const planners = [experienced, expert]
const times = new Map(planners.map(p => [p, []]))
const reference = new Map()

function measure(player, seeds) {
  const start = performance.now()
  const records = runPairs(seeds, [player])
  const elapsed = performance.now() - start
  const rows = records.map(pair => pair[player.id])
  for (const row of rows) {
    if (row.error) throw Error(JSON.stringify(row))
    assert.equal(row.search.plans, row.turns)
  }
  return {rows, elapsed}
}

for (const p of planners) measure(p, controls)
for (let pass = 0; pass < 3; pass++) {
  for (const p of pass % 2 ? planners.toReversed() : planners) {
    const {rows, elapsed} = measure(p, deals)
    times.get(p).push(elapsed)
    if (!pass) reference.set(p, rows)
    else assert.deepEqual(rows, reference.get(p))
  }
}

for (const p of planners) {
  const rows = reference.get(p)
  const sum = key => rows.reduce((total, row) => total + row.search[key], 0)
  const ms = times.get(p).toSorted((a,b) => a - b)[1]
  console.log(JSON.stringify({strategy: p.id, fights: rows.length, plans: sum('plans'),
    previews: sum('previews'), lines: sum('lines'), peak: Math.max(...rows.map(r => r.search.peak)),
    medianMs: Math.round(ms), msPerFight: Number((ms / rows.length).toFixed(2))}))
}
