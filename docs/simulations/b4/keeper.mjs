import {slots, points, checkParty, highest, resolveTurn} from './turn.mjs'

// B4.1b · K1.6.1 campaign profile. All indices are party slots.
export const keeper = Object.freeze({
  name: 'Deadline Keeper',
  maxHp: 136,
  phaseAt: 68,
  bonus: 3,
  cycle: Object.freeze([
    {id: 'pressure', name: 'Tlak termínu', power: 15},
    {id: 'overtime', name: 'Nadčas', power: 9, spread: 5},
    {id: 'signature', name: 'Posledný podpis', power: 8, extra: 8}
  ].map(Object.freeze))
})

export function intent(state, effects = {}) {
  const {turn, boss, before, life, openingLife = life, weak = false, e, prev} = state
  const {redirect = null, lastActor = null, weakPower = 3} = effects
  if (!Number.isSafeInteger(turn) || turn < 1 || !points(boss) || boss > keeper.maxHp) {
    throw new RangeError('Invalid Keeper turn or HP')
  }
  checkParty(life)
  checkParty(openingLife)
  const living = slots.filter(i => life[i] > 0)
  if (!boss || !living.length) return null
  if (!points(before) || before < boss || before > keeper.maxHp) {
    throw new RangeError('Expected Keeper HP at the announcement')
  }
  if (weak && weakPower !== 3 && weakPower !== 4) throw new RangeError('Invalid weakening')

  // Only a new announcement can change phase. Energy and the last caster
  // can still change this turn's intent while the player uses cards.
  const phase = before <= keeper.phaseAt ? 2 : 1
  const move = keeper.cycle[(turn - 1) % keeper.cycle.length]
  const overtime = move.id === 'overtime'
  if (overtime && !points(e)) throw new RangeError('Nadčas requires remaining energy')
  const spread = overtime && e === 0
  let signer = null
  let target
  if (move.id === 'signature') {
    if (lastActor !== null && !living.includes(lastActor)) throw new RangeError('Invalid last caster')
    signer = lastActor ?? highest(living, openingLife)
    target = living
  } else if (spread) {
    target = living
  } else {
    let candidates = living
    if (overtime && living.length > 1) {
      if (!slots.includes(prev)) throw new RangeError('Missing actual recipient of Tlak termínu')
      candidates = living.filter(i => i !== prev)
    }
    target = [living.includes(redirect) ? redirect : highest(candidates, openingLife)]
  }

  const power = spread ? move.spread : move.power
  const force = power + (phase === 2 ? keeper.bonus : 0) - (weak ? weakPower : 0)
  const forces = [0, 0, 0]
  for (const i of target) forces[i] = force + (i === signer ? move.extra : 0)
  return {name: move.name, phase, target, force, forces, fortify: false, signer, spread}
}

export function resolve(state, effects = {}) {
  const result = resolveTurn(state, effects, intent(state, effects))
  // Overtime remembers who actually took Pressure, even if a guard took over.
  if (result.outcome === 'active' && (state.turn - 1) % keeper.cycle.length === 0) {
    result.after.prev = result.strike.target[0]
  }
  return result
}
