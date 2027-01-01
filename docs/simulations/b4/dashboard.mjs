import {slots, points, checkParty, highest, resolveTurn} from './turn.mjs'

// B4.1d · Offline proposal. The two data crystals are combat targets only.
export const dashboard = Object.freeze({
  name: 'Dashboard Colossus',
  status: 'provisional',
  maxHp: 150,
  phaseAt: 60,
  crystalHp: 8,
  wardPerCrystal: 2,
  cycle: Object.freeze([
    Object.freeze({name: 'Filter ohrozených', power: 14, source: 'filter', bonus: 6}),
    Object.freeze({name: 'Miera rizika', power: 7, source: 'dax', bonus: 3}),
    Object.freeze({name: 'Obnova dát', offline: 'Prerušený vzťah', power: 14})
  ]),
  phaseBonus: 3
})

const keys = ['filter', 'dax']
const capacity = crystals => dashboard.wardPerCrystal * keys.filter(k => crystals[k] > 0).length
const shattered = () => ({filter: 0, dax: 0})

export function start(life) {
  checkParty(life)
  const crystals = {filter: dashboard.crystalHp, dax: dashboard.crystalHp}
  const boss = dashboard.maxHp
  return {turn: 1, life: [...life], boss, before: boss, crystals, ward: capacity(crystals)}
}

function validate({turn, life, openingLife = life, sh, before, boss, crystals, ward}, maximum = dashboard.maxHp) {
  checkParty(life)
  checkParty(openingLife)
  if (sh !== undefined) checkParty(sh)
  if (!Number.isSafeInteger(turn) || turn < 1 || !points(boss) || !points(before) ||
      before < boss || before > maximum) throw new RangeError('Invalid turn or boss HP')
  if (!crystals || !keys.every(k => points(crystals[k]) && crystals[k] <= dashboard.crystalHp)) {
    throw new RangeError('Expected HP for both data crystals')
  }
  if (!points(ward) || ward > capacity(crystals)) throw new RangeError('Invalid crystal ward')
}

// One already-priced hit, before the boss response. Re-evaluate the preview
// after every hit. No automatic transfer of excess damage to a second target.
export function applyHit(state, hit) {
  return contractHit(state, hit, dashboard.maxHp)
}

export function contractHit(state, {target, amount, bypass = false}, maximum) {
  if (!points(maximum) || !maximum) throw new RangeError('Invalid Dashboard maximum')
  validate(state, maximum)
  if (!state.boss || !state.life.some(Boolean)) throw new RangeError('Combat has ended')
  if (!points(amount) || !amount || typeof bypass !== 'boolean') throw new RangeError('Invalid hit')
  const crystals = {...state.crystals}
  let {boss, ward} = state
  let blocked = 0, lost
  if (target === 'boss') {
    blocked = bypass ? 0 : Math.min(ward, amount)
    ward -= blocked
    lost = Math.min(boss, amount - blocked)
    boss -= lost
  } else {
    if (!keys.includes(target) || !crystals[target] || bypass) throw new RangeError('Invalid crystal target')
    lost = Math.min(amount, crystals[target])
    crystals[target] -= lost
    // Breakage lowers the ceiling immediately, never refilling a spent ward.
    ward = Math.min(ward, capacity(crystals))
  }
  const after = {...state, life: [...state.life], boss, crystals: boss ? crystals : shattered(), ward: boss ? ward : 0}
  if (state.openingLife) after.openingLife = [...state.openingLife]
  if (state.sh) after.sh = [...state.sh]
  return {after, target, blocked, lost, excess: amount - blocked - lost}
}

// One surviving crystal can restore its partner. Both down means the link
// stays broken. For equal partial damage the filter takes priority.
function repairTarget(crystals) {
  const key = crystals.filter <= crystals.dax ? 'filter' : 'dax'
  return capacity(crystals) && crystals[key] < dashboard.crystalHp ? key : null
}

export function intent(state, effects = {}) {
  return contractIntent(state, effects, dashboard.maxHp)
}

export function contractIntent(state, effects, maximum) {
  if (!points(maximum) || !maximum) throw new RangeError('Invalid Dashboard maximum')
  validate(state, maximum)
  const {turn, before, boss, life, openingLife = life, crystals, weak = false} = state
  const {redirect = null, weakPower = 3} = effects
  const living = slots.filter(i => life[i] > 0)
  if (!boss || !living.length) return null
  if (weak && ![2, 3, 4, 5, 6].includes(weakPower)) throw new RangeError('Invalid weakening')

  const phase = before <= dashboard.phaseAt ? 2 : 1
  const move = dashboard.cycle[(turn - 1) % dashboard.cycle.length]
  const spread = move.source === 'dax'
  const target = spread ? living : [living.includes(redirect) ? redirect : highest(living, openingLife)]
  const bonus = move.source && crystals[move.source] > 0 ? move.bonus : 0
  const force = move.power + bonus + (phase === 2 ? dashboard.phaseBonus : 0) - (weak ? weakPower : 0)
  const forces = slots.map(i => target.includes(i) ? force : 0)
  const refresh = !move.source && phase === 1
  const linked = !move.source && capacity(crystals) > 0
  return {
    name: phase === 2 && move.offline ? move.offline : move.name,
    phase, gatewayOffline: phase === 2, target, force, forces, fortify: false, spread,
    playerTargets: ['boss', ...keys.filter(k => crystals[k] > 0)],
    refresh, repair: refresh ? repairTarget(crystals) : null,
    energyPenalty: linked && phase === 1 ? 1 : 0,
    blockFirstCombo: linked && phase === 2
  }
}

export function resolve(state, effects = {}) {
  return resolveDashboard(state, effects, intent(state, effects))
}

export function resolveDashboard(state, effects, plan) {
  const result = resolveTurn(state, effects, plan)
  const {after, strike, outcome} = result
  after.crystals = after.boss ? {...state.crystals} : shattered()
  result.wardAtImpact = after.ward
  if (!after.boss) after.ward = 0
  result.restored = null
  result.next = {energyPenalty: 0, blockFirstCombo: false}
  if (outcome !== 'active') return result

  // Fire and retaliation must finish before a repair or next-turn effect.
  if (strike.refresh) result.interrupted = capacity(after.crystals) === 0
  if (strike.repair) {
    const target = strike.repair
    result.restored = {target, amount: dashboard.crystalHp - after.crystals[target]}
    after.crystals[target] = dashboard.crystalHp
  }
  after.ward = capacity(after.crystals)
  result.next = {energyPenalty: strike.energyPenalty, blockFirstCombo: strike.blockFirstCombo}
  return result
}
