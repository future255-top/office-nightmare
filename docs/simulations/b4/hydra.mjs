// B4.1a · Offline boss turn. Slots follow the supplied party, never screen order.
export const hydra = Object.freeze({
  name: 'Excel Hydra',
  maxHp: 80,
  ward: 11,
  interrupt: 18,
  cycle: Object.freeze([
    {name: 'Chyba vzorca', aim: 'highest', power: 13},
    {name: 'Trojitý výdych', aim: 'all', power: 8},
    {name: 'Ochrana dát', aim: 'self', power: 0}
  ].map(Object.freeze))
})

const slots = [0, 1, 2]
const points = n => Number.isSafeInteger(n) && n >= 0

function checkParty(values) {
  if (!Array.isArray(values) || values.length !== 3 || !slots.every(i => points(values[i]))) {
    throw new RangeError('Expected three non-negative integer values in party order')
  }
}

// Keep the announced target through healing. A tie belongs to the first live slot.
export function intent({turn, boss, life, openingLife = life, weak = false}, {redirect = null} = {}) {
  if (!Number.isSafeInteger(turn) || turn < 1 || !points(boss) || boss > hydra.maxHp) {
    throw new RangeError('Invalid Hydra turn or HP')
  }
  checkParty(life)
  checkParty(openingLife)
  const living = slots.filter(i => life[i] > 0)
  if (!boss || !living.length) return null

  const move = hydra.cycle[(turn - 1) % hydra.cycle.length]
  const fortify = move.aim === 'self'
  let target = []
  if (move.aim === 'highest') {
    const first = living.reduce((best, i) => openingLife[i] > openingLife[best] ? i : best)
    target = [living.includes(redirect) ? redirect : first]
  } else if (move.aim === 'all') {
    target = living
  }
  const force = Math.max(0, move.power - (weak ? 3 : 0))
  const forces = slots.map(i => target.includes(i) ? force : 0)
  return {name: move.name, phase: 1, target, force, forces, fortify}
}

// The caller supplies the effective fire dose and any armed block reactions.
// No card, passive, deck, save or RNG is consulted here.
export function resolve(state, effects = {}) {
  const {turn, before, life, sh = [0, 0, 0], weak = false} = state
  let {boss, ward = 0} = state
  const {tick: dose = 0, perBlock = 0, reflectCap = 0} = effects
  const plan = intent(state, effects)
  checkParty(sh)
  if (![ward, dose, perBlock, reflectCap].every(points)) throw new RangeError('Invalid shield or effect')

  // One dose bypasses the old ward. A lethal tick cancels even a defensive move.
  const tick = plan ? Math.min(boss, dose) : 0
  boss -= tick
  const strike = boss ? plan : null
  let interrupted = null
  if (strike?.fortify) {
    if (!points(before) || before < state.boss || before > hydra.maxHp) {
      throw new RangeError('Ochrana dát requires Hydra HP at the start of this turn')
    }
    interrupted = before - boss >= hydra.interrupt
    if (!interrupted) ward = Math.max(ward, hydra.ward)
  }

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
  return {strike, tick, interrupted, blocked, loss, fullBlocks, echo, reflected, after, outcome}
}
