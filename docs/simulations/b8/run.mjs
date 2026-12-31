// B8.1 · B7 owns every transition, including the sole end of turn.
// Only the runner holds seeds, the draw pile, RNG and replay records.
import {isDeepStrictEqual as equal} from 'node:util'
import {pathToFileURL} from 'node:url'
import {rules, startHydra, hydraIntent, stepHydra, replayHydra} from '../b7-hydra.mjs'
import {beginner, attacker, defender, average} from './strategies.mjs'

const controls = [1, 7, 47, 104, 1027, 1028]
export const players = Object.freeze([beginner, attacker, defender, average])

export function observe(state) {
  const {team, boss, maxBoss, ward, fire, energy, charge, usedBy, turn, round, hand} = state.heroes
  return structuredClone({
    team, boss, maxBoss, ward, fire, energy, charge, usedBy, turn, round, hand,
    loan: state.loan, perBlock: state.perBlock, intent: hydraIntent(state)
  })
}

export function decide(state, player) {
  if (state.outcome !== 'active') throw Error('Fight finished')
  const view = observe(state)
  // B7.1a starter spells never draw. Evaluate only a card or ultimate on
  // a detached public copy, without the real pile, discard or generator.
  const {loan, perBlock, intent, ...heroes} = view
  const copy = {heroes: {...heroes, pile: []}, loan, perBlock, discard: [], outcome: 'active',
    opening: structuredClone(state.opening)}
  function preview(move) {
    if (move[0] === 'end') throw Error('End of turn is not a preview')
    return stepHydra(copy, move).state
  }
  // The announcement can change after a debuff. Pass only the visible
  // impact, never the simulator state or the result of an enemy turn.
  function impact(move) {
    const next = preview(move)
    return {boss: next.heroes.boss, team: next.heroes.team, intent: hydraIntent(next)}
  }
  return player.choose(view, move => view.boss - preview(move).heroes.boss, impact)
}

function summary(state) {
  const h = state.heroes
  return {outcome: state.outcome, turns: h.turn, life: h.team.map(hero => hero.hp), boss: h.boss}
}

// The nested record has exactly the four keys accepted by B7. Metadata
// and diagnostic information live outside it. A failure keeps its valid prefix.
export function runFight(seed, player, {maxTurns = 40, maxActions = 240} = {}) {
  const record = {rules, rescue: 'elixir', seed, moves: []}
  const run = {strategy: player.id, version: player.version, record}
  let state, move, stage = 'start'
  try {
    state = startHydra(seed)
    run.hand = [...state.heroes.hand]
    while (state.outcome === 'active') {
      stage = 'limit'
      if (state.heroes.turn > maxTurns || record.moves.length >= maxActions) throw Error('Fight limit')
      stage = 'choose'
      move = decide(state, player)
      stage = 'step'
      state = stepHydra(state, move).state
      record.moves.push([...move])
      move = undefined
    }
    stage = 'replay'
    const replay = replayHydra(JSON.parse(JSON.stringify(record)))
    if (!equal(replay.initial.heroes.hand, run.hand) || !equal(replay.final, state)) {
      throw Error('Replay mismatch')
    }
    return {...run, ...summary(state)}
  } catch (error) {
    return {...run, outcome: 'incomplete', error: {
      stage, turn: state?.heroes.turn ?? 0, action: record.moves.length + 1,
      move: move ?? null, message: error.message
    }}
  }
}

export function runPairs(seeds, order = players) {
  return seeds.map(seed => {
    const pair = {seed}
    for (const player of order) {
      const row = runFight(seed, player)
      pair[player.id] = row
      if (!equal(row.hand, pair[order[0].id].hand)) throw Error('Opening mismatch on seed ' + seed)
    }
    return pair
  })
}

export function counts(pairs, order = players) {
  const result = {}
  for (const {id} of order) {
    const totals = {win: 0, loss: 0, draw: 0, incomplete: 0}
    for (const pair of pairs) {
      const outcome = pair[id].outcome
      if (!Object.hasOwn(totals, outcome)) throw Error('Unknown outcome on seed ' + pair.seed)
      totals[outcome]++
    }
    result[id] = totals
  }
  return result
}

export function experiment() {
  const checks = runPairs(controls)
  const batch = runPairs(Array.from({length: 100}, (_, i) => i + 1))
  return {checks, batch}
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const {checks, batch} = experiment()
  const errors = [...checks, ...batch].flatMap(pair =>
    players.map(p => pair[p.id]).filter(run => run.error))
  const report = process.argv.includes('--records') ? {checks, batch} :
    {checks: counts(checks), batch: counts(batch), errors}
  console.log(JSON.stringify(report))
  if (errors.length) process.exitCode = 1
}
