// U1 · Only committed B7 moves are decisions. No strategy is run during analysis.
import {cards} from '../b2-cards.mjs'
import {replayHydra} from '../b7-hydra.mjs'
import {observe} from '../b8/run.mjs'
import {legalMoves} from '../b8/strategies.mjs'

const base = cards.filter(c => c.kind === 'base')
const byKey = new Map(base.map(c => [c.key, c.id]))

export function emptyCounters(team) {
  const heroes = team.map(h => h.id)
  const deck = base.filter(c => heroes.includes(c.heroId))
  return {
    decisions: 0, cardUses: 0, ultimateUses: 0,
    cards: Object.fromEntries(deck.map(c => [c.id, {
      handTurns: 0, opportunityTurns: 0, playedTurns: 0, uses: 0
    }])),
    validationTargets: Object.fromEntries(heroes.map(id => [id, 0])),
    ultimates: Object.fromEntries(heroes.map(id => [id, {
      opportunityFights: 0, opportunityTurns: 0, uses: 0
    }])),
    ends: {total: 0, noEnergy: 0, withEnergyAndMove: 0, withEnergyNoMove: 0}
  }
}

// Each counter belongs to one card or hero. Repeated offers and multiple
// target slots count once per metric, even when the offer changes mid-turn.
function once(seen, counter, metric) {
  if (seen.has(counter)) return
  seen.add(counter)
  counter[metric]++
}

function ultimateOwner(team, key) {
  return team[Number(key.slice(1))].id
}

export function analyzeUsage(record, {details = false} = {}) {
  const {initial, steps, final} = replayHydra(record)
  if (final.outcome === 'active') throw Error('Incomplete Hydra replay on seed ' + record.seed)
  const result = {
    seed: record.seed, outcome: final.outcome, turns: final.heroes.turn,
    life: final.heroes.team.map(h => h.hp), boss: final.heroes.boss,
    ...emptyCounters(initial.heroes.team)
  }
  if (details) result.trace = []

  let state = initial, turn
  const held = new Set(), offered = new Set(), played = new Set()
  for (const [i, step] of steps.entries()) {
    const view = observe(state)
    if (turn !== view.turn) {
      turn = view.turn
      held.clear()
      offered.clear()
      played.clear()
    }
    const options = [...legalMoves(view)]
    const move = record.moves[i]
    result.decisions++
    if (details) result.trace.push({
      index: i + 1, turn, energy: view.energy, charge: view.charge,
      hand: view.hand, options, move: [...move]
    })

    for (const key of view.hand) once(held, result.cards[byKey.get(key)], 'handTurns')
    for (const [key] of options) {
      if (key.startsWith('!')) {
        const ult = result.ultimates[ultimateOwner(view.team, key)]
        ult.opportunityFights = 1
        once(offered, ult, 'opportunityTurns')
      } else {
        once(offered, result.cards[byKey.get(key)], 'opportunityTurns')
      }
    }

    const [key, aim = 0] = move
    if (key === 'end') {
      result.ends.total++
      if (view.energy === 0) result.ends.noEnergy++
      else if (options.length) result.ends.withEnergyAndMove++
      else result.ends.withEnergyNoMove++
    } else if (key.startsWith('!')) {
      result.ultimateUses++
      result.ultimates[ultimateOwner(view.team, key)].uses++
    } else {
      const id = byKey.get(key)
      const card = result.cards[id]
      result.cardUses++
      card.uses++
      once(played, card, 'playedTurns')
      if (id === 'aegis-validacia') result.validationTargets[view.team[aim].id]++
    }
    state = step.state
  }
  return result
}
