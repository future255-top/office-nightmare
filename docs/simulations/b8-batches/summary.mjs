// D3 · Fold verified D2 parts into the B8 report, without per-seed deltas.
import {pathToFileURL} from 'node:url'
import {rules, startHydra} from '../b7-hydra.mjs'
import {controls, counts, players, runPairs} from '../b8/run.mjs'
import {checkCoverage, planRange} from './batches.mjs'
import {openMeasurement} from './checkpoints.mjs'

const ids = players.map(p => p.id)
const sum = values => values.reduce((total, n) => total + n, 0)
const mean = (total, count) => count ? total / count : null
const bins = () => [0, 0, 0]

function median(histogram, count) {
  if (!count) return null
  const lower = Math.floor((count - 1) / 2)
  const upper = Math.floor(count / 2)
  let seen = 0, first
  // Positive integer keys are visited in ascending order for B8's turn range.
  for (const [turn, frequency] of Object.entries(histogram)) {
    seen += frequency
    if (seen > lower) first ??= Number(turn)
    if (seen > upper) return (first + Number(turn)) / 2
  }
  throw Error('Inconsistent turn histogram')
}

function strategyTotals(version, heroes) {
  return {
    version, outcomes: {win: 0, loss: 0, draw: 0, incomplete: 0},
    completed: 0, histogram: {}, totalTurns: 0, totalHp: 0,
    allAlive: 0, alive: Object.fromEntries(heroes.map(h => [h.id, 0]))
  }
}

function addRun(totals, run, heroes, seed, player) {
  if (run?.strategy !== player.id || run.version !== player.version ||
      run.record?.seed !== seed || run.record.rules !== rules || run.record.rescue !== 'elixir' ||
      !Object.hasOwn(totals.outcomes, run.outcome)) {
    throw Error('Unexpected run for ' + player.id + ' on seed ' + seed)
  }
  totals.outcomes[run.outcome]++
  // Only synthetic comparisons can contain incomplete runs. D2 rejects them.
  if (run.outcome === 'incomplete') return null
  const {turns, life} = run
  if (!Number.isSafeInteger(turns) || turns < 1 || !Array.isArray(life) ||
      life.length !== heroes.length || !heroes.every(({max}, i) =>
        Number.isInteger(life[i]) && life[i] >= 0 && life[i] <= max)) {
    throw Error('Invalid result for ' + player.id + ' on seed ' + seed)
  }
  let survivors = 0
  for (const [i, hero] of heroes.entries()) {
    if (life[i] > 0) {
      totals.alive[hero.id]++
      survivors++
    }
  }
  const hp = sum(life)
  if (survivors === heroes.length) totals.allAlive++
  totals.completed++
  totals.histogram[turns] = (totals.histogram[turns] ?? 0) + 1
  totals.totalTurns += turns
  totals.totalHp += hp
  return run.outcome === 'win' ? {turns, hp, survivors} : null
}

function pairTotals(left, right) {
  return {left, right, bothWon: 0, excluded: 0, joint: [bins(), bins(), bins()],
    survivors: bins(), turnDelta: 0, hpDelta: 0}
}

function addPair(pair, a, b) {
  if (!a || !b) {
    pair.excluded++
    return
  }
  const dt = b.turns - a.turns, dh = b.hp - a.hp
  pair.bothWon++
  pair.turnDelta += dt
  pair.hpDelta += dh
  pair.joint[1 + Math.sign(dt)][1 + Math.sign(dh)]++
  pair.survivors[1 + Math.sign(b.survivors - a.survivors)]++
}

function finishPair({left, right, bothWon, excluded, joint, survivors, turnDelta, hpDelta}) {
  const turns = joint.map(sum)
  const teamHp = joint.map((_, i) => sum(joint.map(row => row[i])))
  // In the third row the left side is faster, so invert the HP difference.
  const shorterHp = joint[0].map((n, i) => n + joint[2][2 - i])
  return {left, right, bothWon, excluded, turns, teamHp, survivors, joint, shorterHp,
    meanTurnDelta: mean(turnDelta, bothWon), meanHpDelta: mean(hpDelta, bothWon)}
}

// The data source for real runs is openMeasurement(...).resume(). It verifies
// the checksum and replays each saved fight. Never retain rows across parts.
export function summarizeParts(plan, verifiedParts) {
  const heroes = startHydra(plan.first).heroes.team
  const totals = players.map(p => strategyTotals(p.version, heroes))
  const comparisons = ids.flatMap((left, i) => ids.slice(i + 1).map(right => pairTotals(left, right)))

  function* consume() {
    for (const {part, rows} of verifiedParts) {
      yield part // D1 checks the range and duplicates before we count any rows.
      if (rows.length !== part.last - part.first + 1) throw Error('Wrong row count at ' + part.first)
      for (const [offset, row] of rows.entries()) {
        const seed = part.first + offset
        if (row?.seed !== seed) throw Error('Expected seed ' + seed)
        const wins = {}
        for (const [i, player] of players.entries()) {
          wins[player.id] = addRun(totals[i], row[player.id], heroes, seed, player)
        }
        for (const pair of comparisons) addPair(pair, wins[pair.left], wins[pair.right])
      }
    }
  }
  const {deals} = checkCoverage(plan, consume())
  const strategies = {}
  for (const [i, s] of totals.entries()) {
    const {version, outcomes, completed, histogram, totalTurns, totalHp, allAlive, alive} = s
    strategies[ids[i]] = {version, outcomes, completed, histogram,
      meanTurns: mean(totalTurns, completed), medianTurns: median(histogram, completed),
      meanTeamHp: mean(totalHp, completed), allAlive, alive}
  }
  const pairs = comparisons.map(finishPair)
  const shorterHp = bins().map((_, i) => sum(pairs.map(p => p.shorterHp[i])))
  return {rules, rescue: 'elixir', deals, strategies, pairs, shorterHp}
}

export function referenceRun(directory) {
  const store = openMeasurement({directory, id: 'hydra-d3-reference', plan: planRange(1, 100, 7)})
  const checks = counts(runPairs(controls))
  if (ids.some(id => checks[id].incomplete)) throw Error('Incomplete control run')
  const batch = summarizeParts(store.plan, store.resume())
  return {checks, batch}
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log(JSON.stringify(referenceRun(process.argv[2])))
}
