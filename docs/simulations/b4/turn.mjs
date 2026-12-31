// Shared numerical rules of the offline boss models. No campaign imports.
export const slots = Object.freeze([0, 1, 2])
export const points = n => Number.isSafeInteger(n) && n >= 0

export function checkParty(values) {
  if (!Array.isArray(values) || values.length !== 3 || !slots.every(i => points(values[i]))) {
    throw new RangeError('Expected three non-negative integer values in party order')
  }
}

// Candidates are in party order. Keep the earlier slot on equal HP.
export function highest(candidates, openingLife) {
  return candidates.reduce((best, i) => openingLife[i] > openingLife[best] ? i : best)
}

export function resolveTurn(state, effects, plan) {
  const {turn, life, sh = [0, 0, 0], weak = false} = state
  let {boss, ward = 0} = state
  const {tick: dose = 0, perBlock = 0, reflectCap = 0} = effects
  checkParty(sh)
  if (![ward, dose, perBlock, reflectCap].every(points)) throw new RangeError('Invalid shield or effect')

  // One dose bypasses the old ward. A lethal tick cancels even a defensive move.
  const tick = plan ? Math.min(boss, dose) : 0
  boss -= tick
  const strike = boss ? plan : null
  const incoming = strike?.forces ?? [0, 0, 0]
  const blocked = incoming.map((n, i) => Math.min(n, sh[i]))
  const loss = incoming.map((n, i) => Math.min(life[i], n - blocked[i]))
  const remaining = life.map((hp, i) => hp - loss[i])
  const fullBlocks = slots.filter(i => incoming[i] > 0 && blocked[i] === incoming[i]).length
  const absorbed = blocked.reduce((sum, n) => sum + n, 0)
  const echo = perBlock * fullBlocks
  const reflected = Math.min(reflectCap, Math.floor(absorbed / 2))
  const counter = echo + reflected
  const stopped = Math.min(ward, counter)
  ward -= stopped
  boss = Math.max(0, boss - (counter - stopped))

  const survivors = remaining.some(hp => hp > 0)
  const outcome = boss ? (survivors ? 'active' : 'loss') : (survivors ? 'win' : 'draw')
  // Only persistent combat quantities cross the boundary. The caller supplies
  // next turn's shields, healing, doses and any other hero effects separately.
  const after = {
    turn: outcome === 'active' ? turn + 1 : turn,
    boss, before: boss, ward, life: remaining,
    weak: strike && !strike.fortify ? false : weak
  }
  return {strike, tick, interrupted: null, blocked, loss, fullBlocks, echo, reflected, after, outcome}
}
