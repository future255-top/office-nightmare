// B6.1 · Offline rules. The ledger lasts a campaign, the trigger a single fight.
import {cards} from '../b2-cards.mjs'
import {begin, limits, resolveBossTurn} from '../b3-abilities.mjs'
import {fragmentSlot} from './fragments.mjs'

const cardOwner = new Map(cards.map(card => [card.key, card.heroId]))

function equippedId(ledger) {
  const {equipped} = fragmentSlot(ledger)
  if (![null, 'keeper', 'hydra', 'inbox'].includes(equipped)) {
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
  const firstSwap = id === 'inbox' && used === 1
  const valid = id === 'keeper' ? used === 1 : used === null || priorBlock || firstSwap
  if (!valid) throw new RangeError('Invalid fragment trigger history')
}

// B6.1d · Only B2 card keys belong in the live B3 hand and draw pile.
// B4 retains the original openingHand, spam and discard choices separately.
function checkDeal({hand, pile, team, round}) {
  if (!Array.isArray(hand) || hand.length > limits.hand || !Array.isArray(pile)) {
    throw new RangeError('Invalid hand or draw pile')
  }
  const keys = [...hand, ...pile]
  const living = new Set(team.filter(h => h.hp > 0).map(h => h.id))
  if (new Set(keys).size !== keys.length ||
      keys.some(key => !cardOwner.has(key) || !living.has(cardOwner.get(key))) ||
      (round.discount !== null && !hand.includes(round.discount))) {
    throw new RangeError('Invalid card identity, owner or discount')
  }
}

function exchangeStatus(ledger, {heroes, fragment}, request) {
  if (request.campaignId !== ledger.campaignId) return 'foreign-campaign'
  if (fragment.id !== 'inbox') return 'not-equipped'
  if (!heroes.boss || !heroes.team.some(h => h.hp > 0)) return 'finished'
  if (heroes.turn !== 1) return 'expired'
  if (fragment.triggeredAt !== null) return 'already-used'
  checkDeal(heroes)
  if (!heroes.hand.includes(request.key)) return 'not-in-hand'
  if (!heroes.pile.length) return 'empty-pile'
  return request.confirmed ? 'exchanged' : 'preview'
}

// Check the current hand again on confirmation. A preview never names the
// incoming card. A one-for-one exchange is neither a cast nor an extra draw.
export function exchangeInboxCard(ledger, battle, request) {
  checkBattle(ledger, battle)
  if (!request || typeof request !== 'object' || Array.isArray(request) ||
      !['campaignId', 'key', 'confirmed'].every(field => Object.hasOwn(request, field)) ||
      typeof request.campaignId !== 'string' || !request.campaignId ||
      request.campaignId.trim() !== request.campaignId ||
      typeof request.key !== 'string' || !request.key.trim() || typeof request.confirmed !== 'boolean') {
    throw new RangeError('Expected campaignId, card key and confirmation')
  }
  const reason = exchangeStatus(ledger, battle, request)
  const step = {...structuredClone(battle), activation: null, reason}
  if (reason !== 'exchanged') return step

  const {heroes, fragment} = step
  const outgoing = request.key
  const incoming = heroes.pile.shift()
  heroes.hand[heroes.hand.indexOf(outgoing)] = incoming
  heroes.pile.push(outgoing)
  if (heroes.round.discount === outgoing) heroes.round.discount = null
  fragment.triggeredAt = heroes.turn
  step.activation = {id: fragment.id, turn: heroes.turn, outgoing, incoming}
  return step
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
