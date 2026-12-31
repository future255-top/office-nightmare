import {slots, points, checkParty, highest, resolveTurn} from './turn.mjs'

// B4.1j · Offline proposal. The party decides how to hold the door, never
// whether to leave someone behind. The campaign owns the scene and rewards.
export const corporate = Object.freeze({
  name: 'Corporate Nightmare',
  status: 'provisional',
  maxHp: 192,
  phaseAt: 96,
  kpiStep: 2,
  kpiCap: 4,
  cycle: Object.freeze([
    {name: 'Reorganizácia', power: 18, late: 21},
    {name: 'Rastúce KPI', power: 14, late: 17, area: 8, lateArea: 10},
    {name: 'Protokol nočnej mory', ward: 11, lateWard: 14, interrupt: 18}
  ].map(Object.freeze)),
  finale: Object.freeze({name: 'Posledný termín', scene: 'Druhé dvere', single: 24, team: 10})
})

const [reorganize, targets, protocol] = corporate.cycle
const {finale} = corporate
const reset = () => ({record: null, kpi: 0, finalTurn: null})

export function start(life) {
  checkParty(life)
  return {turn: 1, life: [...life], boss: corporate.maxHp, before: corporate.maxHp, ward: 0, ...reset()}
}

// The transition replaces the next announcement, even in the middle of
// a cycle. The first regular move after the door is always Reorganizácia.
function current(s) {
  const {turn, before, boss, life, openingLife = life, sh, ward = 0, kpi, record, finalTurn} = s
  checkParty(life)
  checkParty(openingLife)
  if (sh !== undefined) checkParty(sh)
  if (!Number.isSafeInteger(turn) || turn < 1 || !points(boss) || !points(before) ||
      before < boss || before > corporate.maxHp || !points(ward)) throw new RangeError('Invalid turn or HP')
  const living = slots.filter(i => life[i] > 0)
  if (!boss || !living.length) return null

  const late = before <= corporate.phaseAt
  if (late ? !points(finalTurn) || finalTurn < 2 || finalTurn > turn : finalTurn !== null) {
    throw new RangeError('Expected the first turn of the final phase')
  }
  const elapsed = turn - (finalTurn ?? 0) - 1
  const move = elapsed < 0 ? finale : corporate.cycle[elapsed % corporate.cycle.length]
  if (move === targets ? !slots.includes(record) : record !== null) throw new RangeError('Invalid recorded slot')
  // Count earlier KPI announcements in each phase, excluding the door.
  const count = n => Math.floor((n + 1) / corporate.cycle.length)
  const past = count(elapsed) + (late ? count(finalTurn - 1) : 0)
  if (!points(kpi) || kpi % corporate.kpiStep || kpi > corporate.kpiCap ||
      kpi > past * corporate.kpiStep) throw new RangeError('Impossible KPI bonus')
  return {move, living, late}
}

export function intent(s, effects = {}) {
  return forecast(s, effects, current(s))
}

function forecast(s, effects, active) {
  if (!active) return null
  const {move, living, late} = active
  const {openingLife = s.life, before, boss, weak = false, kpi, e} = s
  const {lastActor = null, redirect = null, weakPower = 3, tick = 0, cover} = effects
  if (!points(tick) || (weak && weakPower !== 3 && weakPower !== 4)) throw new RangeError('Invalid effect')
  if (move !== finale && cover !== undefined) throw new RangeError('No door choice on this turn')

  let power = 0, spread = false, record = null, choice = null
  let missing = null, wardFloor = 0, nextKpi = kpi
  const fallback = highest(living, openingLife)
  let aim = fallback
  if (move === reorganize) {
    if (lastActor !== null && !living.includes(lastActor)) throw new RangeError('Invalid last actor')
    // The Architect records the signer, even when a guard takes the hit.
    record = lastActor ?? fallback
    aim = record
    power = late ? move.late : move.power
  } else if (move === targets) {
    if (!points(e)) throw new RangeError('Expected energy left after playing')
    record = s.record
    if (living.includes(record)) aim = record
    spread = e === 0
    if (spread) {
      power = late ? move.lateArea : move.area
      nextKpi = Math.min(corporate.kpiCap, kpi + corporate.kpiStep)
    } else {
      power = late ? move.late : move.power
    }
  } else if (move === protocol) {
    const lost = before - boss + Math.min(boss, tick)
    missing = Math.max(0, move.interrupt - lost)
    if (!missing) nextKpi = 0
    else if (tick < boss) wardFloor = late ? move.lateWard : move.ward
  } else {
    // Until the player commits, preview the team option. A slot of 0 is
    // a real choice. Both options buy the same time for Ember.
    choice = cover === undefined ? 'team' : cover
    spread = choice === 'team'
    if (!spread && !living.includes(choice)) throw new RangeError('Expected team or a living guard')
    if (!spread) aim = choice
    power = spread ? move.team : move.single
  }
  const fortify = move === protocol
  const target = fortify ? [] : spread ? living : [living.includes(redirect) ? redirect : aim]
  const force = fortify ? 0 : power + kpi - (weak ? weakPower : 0)
  const forces = slots.map(i => target.includes(i) ? force : 0)
  const pending = move === finale && cover === undefined && tick < boss
  return {name: move.name, phase: late ? 2 : 1, target, force, forces, fortify, spread,
    record, kpi, nextKpi, missing, wardFloor, choice, pending}
}

export function resolve(s, effects = {}) {
  const active = current(s)
  const plan = forecast(s, effects, active)
  if (plan?.pending) throw new RangeError('Confirm how to hold the door')
  const result = resolveTurn(s, effects, plan)
  const {strike, after} = result
  Object.assign(after, reset())
  result.scene = null
  if (result.outcome !== 'active') return result

  if (strike.fortify) {
    result.interrupted = strike.missing === 0
    after.ward = Math.max(after.ward, strike.wardFloor)
  }
  after.kpi = strike.nextKpi
  after.finalTurn = s.finalTurn
  if (strike.phase === 1 && after.boss <= corporate.phaseAt) {
    result.scene = finale.scene
    after.finalTurn = after.turn
  } else if (active.move === reorganize) {
    after.record = strike.record
  }
  return result
}
