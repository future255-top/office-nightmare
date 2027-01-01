import {slots, points, checkParty, highest, resolveTurn} from './turn.mjs'

// B4.1e · Provisional encounter for the offline simulator.
export const query = Object.freeze({
  name: 'Query Architect',
  status: 'provisional',
  maxHp: 156,
  phaseAt: 78,
  cycle: Object.freeze([
    {name: 'INNER JOIN', power: [22, 26]},
    {name: 'DELETE', power: [16, 19], blockNeeded: 8},
    {name: 'ROLLBACK', power: [12, 15], healCap: [10, 14]}
  ].map(move => {
    Object.freeze(move.power)
    if (move.healCap) Object.freeze(move.healCap)
    return Object.freeze(move)
  }))
})

function validate({turn, life, openingLife = life, sh, boss, before, pendingDelete = false}, maximum) {
  if (!Number.isSafeInteger(maximum) || maximum <= 0) throw new RangeError('Invalid maximum')
  checkParty(life)
  checkParty(openingLife)
  if (sh !== undefined) checkParty(sh)
  if (!Number.isSafeInteger(turn) || turn < 1 || !points(boss) || !points(before) ||
      before < boss || before > maximum) throw new RangeError('Invalid turn or boss HP')
  const move = query.cycle[(turn - 1) % query.cycle.length]
  if (typeof pendingDelete !== 'boolean' || (pendingDelete && !move.healCap)) {
    throw new RangeError('DELETE can only affect the deal immediately before ROLLBACK')
  }
  return move
}

// Project the original deal exactly once, before any casts or extra draws.
// The caller sets the removed card aside until cleanup, then discards it.
export function opening(state, hand) {
  return contractOpening(state, hand, query.maxHp)
}
export function contractOpening(state, hand, maximum) {
  validate(state, maximum)
  if (!state.boss || !state.life.some(Boolean)) throw new RangeError('Combat has ended')
  if (!Array.isArray(hand) || hand.length > 5 || new Set(hand).size !== hand.length ||
      ![...hand].every(id => typeof id === 'string' && id.trim())) {
    throw new RangeError('Expected at most five unique opening card IDs')
  }
  const kept = [...hand]
  const removed = state.pendingDelete && kept.length > 1 ? kept.pop() : null
  return {kept, removed}
}

// One entry per resolved action, including zeroes. Multiple hits and triggered
// effects of a single card stay together. The end-of-turn tick is separate.
function interruptedByActions(losses, damage) {
  if (!Array.isArray(losses)) throw new RangeError('Expected action losses')
  let previous = false, interrupted = false
  for (const lost of losses) {
    if (!points(lost) || lost > damage) throw new RangeError('Invalid HP loss for action')
    damage -= lost
    if (previous && lost > 0) interrupted = true
    previous = lost > 0
  }
  if (damage) throw new RangeError('Action losses must account for the entire HP change')
  return interrupted
}

export function intent(state, effects = {}) {
  return contractIntent(state, effects, query.maxHp)
}
export function contractIntent(state, effects, maximum) {
  const move = validate(state, maximum)
  const {before, boss, life, openingLife = life, weak = false, sh = [0, 0, 0]} = state
  const {redirect = null, weakPower = 3, actionLoss = []} = effects
  const living = slots.filter(i => life[i] > 0)
  if (!boss || !living.length) return null
  if (weak && ![2, 3, 4, 5, 6].includes(weakPower)) throw new RangeError('Invalid weakening')

  const phase = before <= query.phaseAt ? 2 : 1
  const power = move.power[phase - 1] - (weak ? weakPower : 0)
  const join = move === query.cycle[0]
  const primary = !join && living.includes(redirect) ? redirect : highest(living, openingLife)
  const target = [primary]
  const forces = [0, 0, 0]
  // Weaken the shared pool once. An unmatched second share expires.
  const force = join ? Math.ceil(power / 2) : power
  forces[primary] = force
  if (join && living.length > 1) {
    const partner = highest(living.filter(i => i !== primary), openingLife)
    target.push(partner)
    forces[partner] = power - force
  }

  const blockNeeded = move.blockNeeded ?? 0
  const healCap = move.healCap?.[phase - 1] ?? 0
  let interrupted = null
  if (blockNeeded) interrupted = Math.min(sh[primary], force) >= blockNeeded
  if (healCap) interrupted = interruptedByActions(actionLoss, before - boss)
  const heal = interrupted ? 0 : Math.min(healCap, before - boss)
  return {name: move.name, phase, target, force, forces, fortify: false, spread: target.length > 1,
    blockNeeded, healCap, interrupted, heal}
}

export function resolve(state, effects = {}) {
  return resolveQuery(state, effects, intent(state, effects))
}
export function resolveQuery(state, effects, plan) {
  const result = resolveTurn(state, effects, plan)
  const {after, strike} = result
  after.pendingDelete = false
  result.healed = 0
  if (result.outcome !== 'active') return result

  // No revival, no undoing burn or retaliation, no healing past the snapshot.
  result.interrupted = strike.interrupted
  after.pendingDelete = strike.blockNeeded > 0 && !strike.interrupted
  result.healed = strike.heal
  after.boss += result.healed
  after.before = after.boss
  return result
}
