// B6.1c · Offline rules. The ledger lasts a campaign, the trigger a single fight.
import {begin, resolveBossTurn} from '../b3-abilities.mjs'
import {fragmentSlot} from './fragments.mjs'

function equippedId(ledger) {
  const {equipped} = fragmentSlot(ledger)
  if (equipped !== null && equipped !== 'keeper' && equipped !== 'hydra') {
    throw new RangeError('Fragment effect not modelled yet')
  }
  return equipped
}

// Inspect the committed B4 block count, never the number of shields or targets.
function trigger(fragment, turn, result) {
  if (fragment.triggeredAt !== null) return null
  const {id} = fragment
  if (id === 'keeper' && turn === 1 && !result) return {id, turn, energy: 1}
  if (id === 'hydra' && result?.outcome === 'active' && result.fullBlocks > 0) {
    return {id, turn, power: 3}
  }
  return null
}

// New fights only. Resume by restoring heroes and fragment together, including
// the already adjusted energy and any cards played during the first turn.
export function beginFragmentBattle(ledger, party, options) {
  const id = equippedId(ledger)
  const heroes = begin(party, options)
  const fragment = {campaignId: ledger.campaignId, id, turn: heroes.turn, triggeredAt: null}
  const activation = trigger(fragment, heroes.turn)
  if (activation) {
    heroes.energy += activation.energy
    if (!Number.isSafeInteger(heroes.energy)) throw new RangeError('Invalid starting energy')
    fragment.triggeredAt = heroes.turn
  }
  return {heroes, fragment, activation}
}

function checkBattle(ledger, {heroes, fragment}) {
  const id = equippedId(ledger)
  if (!fragment || fragment.campaignId !== ledger.campaignId || id !== fragment.id ||
      !Number.isSafeInteger(fragment.turn) || fragment.turn < 1 || fragment.turn !== heroes?.turn) {
    throw new RangeError('Mismatched fragment, campaign or turn')
  }
  const used = fragment.triggeredAt
  const priorBlock = id === 'hydra' && Number.isSafeInteger(used) && used > 0 && used < fragment.turn
  const valid = id === 'keeper' ? used === 1 : used === null || priorBlock
  if (!valid) throw new RangeError('Invalid fragment trigger history')
}

// B4 normally finishes boss-specific bookkeeping before returning to B3.
// If the extra counter ends combat, discard only the pending next-turn data.
function finishImpact(model, result, turn) {
  const {life, weak} = result.after
  const reset = model.start?.(life) ?? {}
  if ('spam' in result.after) reset.spam = 0
  if ('pendingDelete' in result.after) reset.pendingDelete = false
  if ('wardAtImpact' in result) {
    reset.crystals = {filter: 0, dax: 0}
    result.restored = null
    result.next = {energyPenalty: 0, blockFirstCombo: false}
  }
  if ('healed' in result) result.healed = 0
  for (const key of ['warning', 'upgrade', 'scene']) {
    if (key in result) result[key] = null
  }
  result.interrupted = null
  result.after = {...reset, turn, boss: 0, before: 0, ward: 0, life, weak}
  result.outcome = life.some(hp => hp > 0) ? 'win' : 'draw'
}

// The three points land after echo/reflection, against the remaining ward at
// impact. Colossus recharges and Query heals only if it survives that impact.
function applyCounter(model, result, activation) {
  const {after, strike} = result
  const ward = result.wardAtImpact ?? after.ward
  const hp = after.boss - (result.healed ?? 0)
  const absorbed = Math.min(ward, activation.power)
  const damage = Math.min(hp, activation.power - absorbed)
  if ('wardAtImpact' in result) result.wardAtImpact -= absorbed
  else after.ward -= absorbed
  after.boss -= damage
  after.before = after.boss
  if (damage === hp) {
    finishImpact(model, result, activation.turn)
  } else {
    // Reconcile announcements that B4 already prepared from the previous HP.
    if (result.warning) result.warning.force = model.intent(after).force
    if (model.hallucination && strike.phase === 1 && after.boss <= model.hallucination.phaseAt) {
      result.upgrade = model.hallucination.upgrade
    }
    if (model.corporate && strike.phase === 1 && after.boss <= model.corporate.phaseAt) {
      result.scene = model.corporate.finale.scene
      after.finalTurn = after.turn
      after.record = null
    }
  }
  return {...activation, absorbed, damage}
}

// One joint turn. The adapter runs inside resolveBossTurn, before B3 can
// grant delayed healing, energy or a fresh hand after a lethal counter.
export function resolveFragmentTurn(ledger, battle, model, opening, effects, next) {
  checkBattle(ledger, battle)
  const {heroes, fragment} = battle
  let activation = null
  const adapter = {
    resolve(input, modifiers) {
      const result = model.resolve(input, modifiers)
      const event = trigger(fragment, heroes.turn, result)
      if (event) activation = applyCounter(model, result, event)
      return result
    }
  }
  const step = resolveBossTurn(heroes, adapter, opening, effects, next)
  const triggeredAt = activation?.turn ?? fragment.triggeredAt
  return {...step, fragment: {...fragment, turn: step.heroes.turn, triggeredAt}, activation}
}
