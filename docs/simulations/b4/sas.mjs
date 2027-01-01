import {slots, points, checkParty, highest, resolveTurn} from './turn.mjs'

// B4.1f · Offline proposal. Durations follow the moves of one five-turn cycle.
export const sas = Object.freeze({
  name: 'SAS Necromancer',
  status: 'provisional',
  maxHp: 160,
  phaseAt: 80,
  macroDamage: 3,
  surcharge: 1,
  minionHp: 6,
  perMinion: 6,
  cycle: Object.freeze([
    {name: 'Opakovaný výpočet', power: 13},
    {name: 'Chýbajúca hodnota', power: 6, area: true},
    {name: 'Spojenie tabuliek', power: 12},
    {name: 'Obnovené záznamy', power: 5, area: true},
    {name: 'Celkový súčet', power: 16}
  ].map(Object.freeze))
})

const [macro, overflow, merge, batch, fatal] = sas.cycle
const minionIds = ['batch1', 'batch2']
const empty = () => ({macro: null, overflow: null, merged: null, fatal: null, minions: [0, 0]})
const moveFor = turn => sas.cycle[(turn - 1) % sas.cycle.length]

function copy(s) {
  const state = {...s, life: [...s.life], minions: [...s.minions]}
  if (s.openingLife) state.openingLife = [...s.openingLife]
  if (s.sh) state.sh = [...s.sh]
  return state
}

export function start(life) {
  checkParty(life)
  return {turn: 1, life: [...life], boss: sas.maxHp, before: sas.maxHp, ward: 0, ...empty()}
}

function validate(s, maximum = sas.maxHp) {
  const {turn, life, openingLife = life, before, boss, sh, ward = 0, minions} = s
  checkParty(life)
  checkParty(openingLife)
  if (sh !== undefined) checkParty(sh)
  if (!Number.isSafeInteger(turn) || turn < 1 || !points(boss) || !points(before) ||
      before < boss || before > maximum || !points(ward)) throw new RangeError('Invalid SAS state')
  const move = moveFor(turn)
  if (!Array.isArray(minions) || minions.length !== 2 ||
      !minionIds.every((_, i) => points(minions[i]) && minions[i] <= sas.minionHp) ||
      (move !== fatal && minions.some(Boolean))) throw new RangeError('Invalid minions')
  const live = i => slots.includes(i) && life[i] > 0
  if ((s.macro !== null && (!live(s.macro) || (move !== overflow && move !== merge))) ||
      (s.overflow !== null && (!live(s.overflow) || move !== merge)) ||
      (s.macro !== null && s.overflow !== null && s.macro !== s.overflow) ||
      (s.merged !== null && (!live(s.merged) || move !== batch)) ||
      (s.fatal !== null && (!live(s.fatal) || move !== fatal))) {
    throw new RangeError('Stale effect or invalid carrier')
  }
  if (!boss || !life.some(Boolean)) return null
  if (move === fatal && s.fatal === null) throw new RangeError('Missing announced target')
  return move
}

// Quote the price before any effect of the card, including a cleanse.
export function cost(s, {owner, cost, ultimate = false}, maximum = sas.maxHp) {
  if (!validate(s, maximum) || !slots.includes(owner) || !s.life[owner] || !points(cost) ||
      typeof ultimate !== 'boolean') throw new RangeError('Invalid cast')
  const price = cost + (!ultimate && s.overflow === owner ? sas.surcharge : 0)
  if (!points(price)) throw new RangeError('Invalid price')
  return price
}

// One externally granted removal per call. Heroes, cards and energy belong to the caller.
export function cleanse(s, owner, effect) {
  if (!validate(s) || !slots.includes(owner) || !['macro', 'overflow', 'merged'].includes(effect) ||
      s[effect] !== owner) throw new RangeError('Expected an active effect on this hero')
  return {...copy(s), [effect]: null}
}

// Immediate player hit. A minion never shares damage or its HP pool with the boss.
export function applyHit(s, {target, amount, bypass = false}, maximum = sas.maxHp) {
  if (!validate(s, maximum) || !points(amount) || !amount || typeof bypass !== 'boolean') {
    throw new RangeError('Invalid hit')
  }
  const i = minionIds.indexOf(target)
  const main = target === 'boss'
  if (!main && (i < 0 || !s.minions[i] || bypass)) throw new RangeError('Invalid minion hit')
  const after = copy(s)
  after.ward ??= 0
  const blocked = main && !bypass ? Math.min(after.ward, amount) : 0
  const lost = Math.min(main ? s.boss : s.minions[i], amount - blocked)
  after.ward -= blocked
  if (main) after.boss -= lost
  else after.minions[i] -= lost
  if (!after.boss) Object.assign(after, empty())
  return {after, target, blocked, lost, excess: amount - blocked - lost}
}

export function intent(s, effects = {}) {
  return contractIntent(s, effects, sas.maxHp)
}

export function contractIntent(s, effects, maximum) {
  const move = validate(s, maximum)
  if (!move) return null
  const {life, openingLife = life, weak = false, minions} = s
  const {redirect = null, weakPower = 3} = effects
  if (weak && ![2, 3, 4, 5, 6].includes(weakPower)) throw new RangeError('Invalid weakening')
  const living = slots.filter(i => life[i] > 0)
  const first = highest(living, openingLife)
  const phase = s.before <= sas.phaseAt ? 2 : 1
  const spread = !!move.area
  const primary = spread ? null : living.includes(redirect) ? redirect : s.fatal ?? first
  const allies = minionIds.filter((_, i) => minions[i])
  const bonus = move === fatal ? allies.length * sas.perMinion : 0
  const force = move.power + (phase === 2 ? (spread ? 2 : 3) : 0) + bonus - (weak ? weakPower : 0)
  const forces = slots.map(i => life[i] && (spread || primary === i) ? force : 0)
  // Direct damage uses shields first. Macro stays on its original slot even
  // when the single attack is redirected. One block reaction per hero.
  if (s.macro !== null) forces[s.macro] += sas.macroDamage
  const target = living.filter(i => forces[i] > 0)
  const carrier = move === macro ? primary : move === overflow ? s.macro ?? first : null
  return {name: move.name, phase, target, primary, force, forces, fortify: false, spread,
    carrier, dotTarget: s.macro, canMerge: move === merge && s.macro !== null && s.overflow !== null,
    playerTargets: ['boss', ...allies], bonus}
}

export function resolve(s, effects = {}) {
  return resolveSas(s, effects, intent(s, effects))
}

export function resolveSas(s, effects, plan, maximum = sas.maxHp) {
  const result = resolveTurn(s, effects, plan)
  const {after, strike} = result
  Object.assign(after, empty())
  result.warning = null
  if (result.outcome !== 'active') return result

  const move = moveFor(s.turn)
  const survives = i => i !== null && after.life[i] > 0
  if (move === macro || move === overflow) {
    const i = strike.carrier
    // Damage from Macro alone cannot apply Overflow through a full direct block.
    result.interrupted = !survives(i) || result.blocked[i] >= strike.force
    if (!result.interrupted) after[move === macro ? 'macro' : 'overflow'] = i
    if (move === overflow && survives(s.macro)) after.macro = s.macro
  } else if (move === merge) {
    result.interrupted = !strike.canMerge || !survives(s.macro)
    if (!result.interrupted) after.merged = s.macro
  } else if (move === batch) {
    const living = slots.filter(survives)
    const marked = survives(s.merged)
    after.minions = [sas.minionHp, marked ? sas.minionHp : 0]
    after.fatal = marked ? s.merged : highest(living, after.life)
    const next = contractIntent(after, {}, maximum)
    result.warning = {name: next.name, target: after.fatal, force: next.force}
  }
  return result
}
