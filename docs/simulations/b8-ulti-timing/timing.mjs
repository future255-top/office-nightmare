// T1 · Read only the decisions in a completed Hydra record. B7 owns all
// transitions, including a lethal final card with no subsequent decision.
import {isDeepStrictEqual} from 'node:util'
import {canUseUltimate, limits} from '../b3-abilities.mjs'
import {replayHydra} from '../b7-hydra.mjs'
import {analyzeUsage} from '../b8-card-usage/usage.mjs'

const eligible = heroes => heroes.team
  .filter(h => canUseUltimate(heroes, h.id))
  .map(h => h.id)

function moment({index, move}, heroes, eligibleHeroes) {
  return {
    index, turn: heroes.turn, energy: heroes.energy, charge: heroes.charge,
    eligibleHeroes: [...eligibleHeroes], move: [...move]
  }
}

function category(charged, first, used) {
  if (!charged) return 'uncharged'
  if (!first) return 'noOpportunity'
  if (!used) return 'unused'
  return first.index === used.index ? 'immediate' : 'delayed'
}

export function analyzeTiming(record) {
  // B7 validates rules, route, seed, actions, targets and terminal boundaries.
  // An absent aim is legal, but an explicit missing slot is not a recorded aim.
  const missingAim = m => Array.isArray(m) && m.length === 2 && m[1] === undefined
  if (!Array.isArray(record?.moves) || record.moves.some(missingAim) ||
      !['rules', 'rescue', 'seed', 'moves'].every(k => Object.hasOwn(record, k))) {
    throw Error('Invalid Hydra record')
  }
  const {trace, outcome, turns, decisions} = analyzeUsage(record, {details: true})
  const {initial, steps} = replayHydra(record)
  let before = initial.heroes
  let charged = null, firstOpportunity = null, used = null, opportunities = 0
  const offeredTurns = new Set()

  for (const [i, {state}] of steps.entries()) {
    const after = state.heroes
    const decision = trace[i]
    const available = eligible(before)
    // U1 describes the visible options. Compare every offer against B3
    // on the actual state, even on an end or after the one permitted use.
    const options = decision.options.filter(([key]) => key.startsWith('!'))
    const offered = options.map(([key]) => before.team[Number(key.slice(1))].id)
    if (!isDeepStrictEqual(available, offered)) {
      throw Error('U1/B3 mismatch on seed ' + record.seed + ', decision ' + decision.index)
    }

    if (available.length) {
      opportunities++
      offeredTurns.add(before.turn)
      firstOpportunity ??= {
        ...moment(decision, before, available),
        cardAvailable: decision.options.length > options.length
      }
    }
    if (!before.usedBy && after.usedBy) {
      used = {...moment(decision, before, available), owner: after.usedBy}
    }
    if (!charged && after.charge === limits.charge) {
      charged = moment(decision, after, eligible(after))
    }
    before = after
  }

  return {
    seed: record.seed, outcome, turns, decisions,
    category: category(charged, firstOpportunity, used),
    charged, firstOpportunity, used, opportunities, opportunityTurns: offeredTurns.size,
    // Charge is observed AFTER a move. The very next offer has zero intervening decisions.
    wait: firstOpportunity ? {
      decisions: firstOpportunity.index - charged.index - 1,
      turns: firstOpportunity.turn - charged.turn
    } : null,
    // Both endpoints of the delay are BEFORE a decision, including an end.
    delay: used ? {
      decisions: used.index - firstOpportunity.index,
      turns: used.turn - firstOpportunity.turn
    } : null,
    remainingTurns: used ? turns - used.turn : null
  }
}
