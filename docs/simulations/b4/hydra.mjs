import {slots, points, checkParty, highest, resolveTurn} from './turn.mjs'

// B4.1a · Offline boss turn. Slots follow the supplied party, never screen order.
export const hydra = Object.freeze({
  name: 'Excel Hydra',
  maxHp: 80,
  ward: 11,
  interrupt: 18,
  cycle: Object.freeze([
    {name: 'Chyba vzorca', aim: 'highest', power: 13},
    {name: 'Trojité hodnotenie', aim: 'all', power: 8},
    {name: 'Ochrana dát', aim: 'self', power: 0}
  ].map(Object.freeze))
})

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
    const first = highest(living, openingLife)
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
  const result = resolveTurn(state, effects, intent(state, effects))
  if (result.strike?.fortify) {
    const {before} = state
    if (!points(before) || before < state.boss || before > hydra.maxHp) {
      throw new RangeError('Ochrana dát requires Hydra HP at the start of this turn')
    }
    const {after} = result
    result.interrupted = before - after.boss >= hydra.interrupt
    if (!result.interrupted) after.ward = Math.max(after.ward, hydra.ward)
  }
  return result
}
