// B8.2a · Summarise verified B8.1 runs. Never feed statistics back to players.
import {isDeepStrictEqual as equal} from 'node:util'
import {pathToFileURL} from 'node:url'
import {rules, startHydra} from '../b7-hydra.mjs'
import {counts, experiment, players} from './run.mjs'

const ids = players.map(p => p.id)
const sum = values => values.reduce((a, b) => a + b, 0)
const mean = values => values.length ? sum(values) / values.length : null
const alive = hp => hp > 0
const survivors = row => row.life.filter(alive).length

function validate(batch) {
  if (!batch.length) throw Error('Empty batch')
  const seen = new Set()
  for (const pair of batch) {
    const {seed} = pair
    if (seen.has(seed)) throw Error('Duplicate seed ' + seed)
    seen.add(seed)
    const {hand, team} = startHydra(seed).heroes
    for (const {id, version} of players) {
      const row = pair[id]
      if (row?.strategy !== id || row.version !== version || row.record?.seed !== seed ||
          row.record.rules !== rules || row.record.rescue !== 'elixir' || !equal(row.hand, hand)) {
        throw Error('Mismatched run ' + id + ' on seed ' + seed)
      }
      if (row.outcome === 'incomplete') continue
      if (!Number.isSafeInteger(row.turns) || row.turns < 1 || !Array.isArray(row.life) ||
          row.life.length !== team.length || !team.every(({max}, i) =>
            Number.isInteger(row.life[i]) && row.life[i] >= 0 && row.life[i] <= max)) {
        throw Error('Invalid result ' + id + ' on seed ' + seed)
      }
    }
  }
}

function describe(rows, heroes) {
  const turns = rows.map(r => r.turns).sort((a, b) => a - b)
  const half = turns.length / 2
  const histogram = {}
  for (const turn of turns) histogram[turn] = (histogram[turn] ?? 0) + 1
  const living = heroes.map((id, i) => [id, rows.filter(r => alive(r.life[i])).length])
  return {
    completed: rows.length, histogram, meanTurns: mean(turns),
    medianTurns: turns.length ? (turns[Math.ceil(half) - 1] + turns[Math.floor(half)]) / 2 : null,
    meanTeamHp: mean(rows.map(r => sum(r.life))),
    allAlive: rows.filter(r => r.life.every(alive)).length, alive: Object.fromEntries(living)
  }
}

// Read all signed differences as right minus left. Condition on two wins:
// a rapid defeat must never count as a faster victory.
function compare(batch, left, right, details) {
  const turns = [0, 0, 0], teamHp = [0, 0, 0], living = [0, 0, 0]
  const joint = turns.map(() => [0, 0, 0])
  const deltas = []
  for (const pair of batch) {
    const a = pair[left], b = pair[right]
    if (a.outcome !== 'win' || b.outcome !== 'win') continue
    const dt = b.turns - a.turns
    const dh = sum(b.life) - sum(a.life)
    const ds = survivors(b) - survivors(a)
    const t = 1 + Math.sign(dt), h = 1 + Math.sign(dh)
    turns[t]++
    teamHp[h]++
    living[1 + Math.sign(ds)]++
    joint[t][h]++
    deltas.push({seed: pair.seed, turns: dt, teamHp: dh, survivors: ds})
  }
  // With unequal lengths, orient the health difference towards the faster side.
  const shorterHp = joint[0].map((n, i) => n + joint[2][2 - i])
  return {
    left, right, bothWon: deltas.length, excluded: batch.length - deltas.length,
    turns, teamHp, survivors: living, joint, shorterHp,
    meanTurnDelta: mean(deltas.map(d => d.turns)), meanHpDelta: mean(deltas.map(d => d.teamHp)),
    ...(details ? {deltas} : {})
  }
}

export function summarize(batch, {details = false} = {}) {
  validate(batch)
  const heroes = startHydra(batch[0].seed).heroes.team.map(h => h.id)
  const totals = counts(batch)
  const strategies = {}
  for (const {id, version} of players) {
    const rows = batch.map(p => p[id]).filter(r => r.outcome !== 'incomplete')
    strategies[id] = {version, outcomes: totals[id], ...describe(rows, heroes)}
  }
  const pairs = ids.flatMap((left, i) => ids.slice(i + 1).map(right =>
    compare(batch, left, right, details)))
  const shorterHp = [0, 1, 2].map(i => sum(pairs.map(p => p.shorterHp[i])))
  return {rules, rescue: 'elixir', deals: batch.length, strategies, pairs, shorterHp}
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const {checks, batch} = experiment()
  const errors = [...checks, ...batch].flatMap(pair => ids.map(id => pair[id])
    .filter(r => r.outcome === 'incomplete'))
  if (errors.length) {
    console.error(JSON.stringify(errors))
    process.exitCode = 1
  } else {
    const report = summarize(batch, {details: process.argv.includes('--details')})
    console.log(JSON.stringify({checks: counts(checks), batch: report}))
  }
}
