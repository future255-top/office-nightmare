import {corporateChallenges} from './corporate-challenges.mjs'
import {capture} from './late-evidence.mjs'
import {hallucinationChallenges, reorderDraw} from './hallucination-challenges.mjs'
// B6.1 · Offline rules. The ledger lasts a campaign, the trigger a single fight.
import {cards} from '../b2-cards.mjs'
import {begin, limits, resolveBossTurn, resolveCard, ultimate} from '../b3-abilities.mjs'
import {intent as inboxIntent} from '../b4/inbox.mjs'
import {resolve as hydra21} from '../b4/v21/hydra.mjs'
import {resolve as keeper21} from '../b4/v21/keeper.mjs'
import {fragmentSlot} from './fragments.mjs'
import {checkReturn, restoreLoadout} from './slots.mjs'
import {hydraRewards, keeperTurns, claimedOptions} from './challenges.mjs'
import {inboxChallenges} from './inbox-challenges.mjs'
import {dashboardChallenges} from './dashboard-challenges.mjs'
import {queryChallenges} from './query-challenges.mjs'
import {sasChallenges, acceptsPenalty} from './sas-challenges.mjs'
import {meetingChallenges, protectCarry} from './meeting-challenges.mjs'
import {auditorChallenges, checkAuditCasts, ultimateKey, auditFocus} from './auditor-challenges.mjs'
import {hydraCounterPower} from './hydra-challenges.mjs'

const cardOwner = new Map(cards.map(card => [card.key, card.heroId]))
const printedCost = new Map(cards.map(card => [card.key, card.cost]))
const teamShields = new Set(cards.filter(card => card.effect === 'shieldAll').map(card => card.key))

// Inspect the committed B4 block count, never the number of shields or targets.
function hydraTrigger(fragment, turn, result, rewards) {
  if (fragment.triggeredAt !== null || result.outcome !== 'active' || !result.fullBlocks) return null
  return {id: fragment.id, turn, power: hydraCounterPower(rewards, result)}
}

function keeperTrigger(fragment, turn, due = 1) {
  if (fragment.id !== 'keeper' || fragment.triggeredAt !== null || turn !== due) return null
  return {id: fragment.id, turn, energy: 1}
}

// Only at the start of an actual turn. A restore never runs a trigger.
function activateStart(fragment, heroes, keeperTurn) {
  const activation = keeperTrigger(fragment, heroes.turn, keeperTurn)
  if (activation) {
    heroes.energy += activation.energy
    if (!Number.isSafeInteger(heroes.energy)) throw new RangeError('Invalid starting energy')
    fragment.triggeredAt = heroes.turn
  }
  return activation
}

export function beginFragmentBattle(ledger, party, options, encounter) {
  const {equipped: id} = fragmentSlot(ledger)
  const heroes = begin(party, options)
  const fragment = {campaignId: ledger.campaignId, id, turn: heroes.turn, triggeredAt: null}
  if (id === 'corporate') {
    checkReturn(ledger, encounter)
    const {mode, battleId, bossId} = encounter
    Object.assign(fragment, {mode, battleId, bossId})
  }
  if (id === 'auditor') fragment.actions = []
  if (id === 'hallucination') fragment.lastDraw = null
  const activation = activateStart(fragment, heroes)
  return {heroes, fragment, activation}
}

function checkBattle(ledger, {heroes, fragment}) {
  const {equipped: id} = fragmentSlot(ledger)
  if (!fragment || fragment.campaignId !== ledger.campaignId || id !== fragment.id ||
      !Number.isSafeInteger(fragment.turn) || fragment.turn < 1 || fragment.turn !== heroes?.turn) {
    throw new RangeError('Mismatched fragment, campaign or turn')
  }
  const used = fragment.triggeredAt
  const priorImpact = ['hydra', 'sas', 'meeting', 'corporate'].includes(id) &&
    Number.isSafeInteger(used) && used > 0 && used < fragment.turn
  // B3 keeps the turn number on a terminal impact.
  const finalCorrection = id === 'corporate' && used === fragment.turn &&
    (!heroes.boss || !heroes.team.some(h => h.hp > 0))
  const firstSwap = id === 'inbox' && used === 1
  const priorAction = ['dashboard', 'query', 'auditor', 'hallucination'].includes(id) &&
    Number.isSafeInteger(used) && used > 0 && used <= fragment.turn
  const valid = id === 'keeper' ? used === 1 :
    used === null || priorImpact || finalCorrection || firstSwap || priorAction
  if (!valid) throw new RangeError('Invalid fragment trigger history')
  if (id === 'corporate') checkReturn(ledger, fragment)
  if (id === 'auditor') checkAudit(fragment, heroes)
  if (id === 'hallucination') {
    if (heroes.boss && heroes.team.some(h => h.hp > 0)) checkDeal(heroes)
    checkDrawHistory(fragment, heroes)
  }
  if (id === 'query' && (!Number.isSafeInteger(heroes.ward) || heroes.ward < 0 ||
      !Number.isSafeInteger(heroes.boss) || heroes.boss < 0)) {
    throw new RangeError('Invalid boss HP or ward')
  }
}

// B6.1e · B3 has already applied the action, including passives. For a team
// shield the first living recipient in party order wins ties. A targeted
// shield precedes the secondary shield Nexus gets for protecting an ally.
function firstShield(heroes, previous, key, parts) {
  const gained = heroes.team.filter((h, i) =>
    h.hp > 0 && h.shield > (previous?.team[i].shield ?? 0))
  if (!parts || gained.length < 2) return gained[0]

  const newOracle = heroes.round.triggered.includes('oracle') &&
    !previous.round.triggered.includes('oracle')
  const positive = part => part.type === 'shield' && part.amount > 0
  for (const part of parts) {
    if (newOracle && part.type === 'draw' && part.amount > 0) {
      return gained.find(h => h.id === 'oracle')
    }
    if (positive(part)) {
      if (teamShields.has(key)) {
        return gained.find(h => parts.some(p => positive(p) && p.target === h.id))
      }
      return gained.find(h => h.id === part.target)
    }
  }
}

// Only write to the newly resolved step. The extra three points do not
// trigger another card, passive, block or reflection.
function boostShield(heroes, fragment, previous, key, parts, rule) {
  if (fragment?.id !== 'dashboard' || fragment.triggeredAt !== null) return null
  let target = firstShield(heroes, previous, key, parts)
  if (!target) return null
  const bonus = 3
  // Only a simultaneous team grant can be redistributed. Ignore an unrelated
  // passive or an earlier shield on a hero outside this grant.
  if (rule && previous && (!parts || (teamShields.has(key) && parts[0]?.type === 'shield'))) {
    const recipients = heroes.team.filter((h, i) => h.hp > 0 && h.shield > previous.team[i].shield &&
      (!parts || parts.some(p => p.type === 'shield' && p.target === h.id && p.amount > 0)))
    if (recipients.length > 1 && recipients.includes(target)) {
      if (rule === 'split') {
        const shares = recipients.map((h, i) => {
          const amount = Math.floor(bonus / recipients.length) + Number(i < bonus % recipients.length)
          if (!Number.isSafeInteger(h.shield + amount)) throw new RangeError('Invalid shield total')
          h.shield += amount
          return {target: h.id, amount}
        })
        fragment.triggeredAt = heroes.turn
        return {id: fragment.id, turn: heroes.turn, shares, shield: bonus}
      }
      target = recipients.reduce((best, h) =>
        (rule === 'highest' ? h.hp > best.hp : h.hp < best.hp) ? h : best)
    }
  }
  if (!Number.isSafeInteger(target.shield + bonus)) throw new RangeError('Invalid shield total')
  target.shield += bonus
  fragment.triggeredAt = heroes.turn
  return {id: fragment.id, turn: heroes.turn, target: target.id, shield: bonus}
}

// B3 clears the old shields before granting Aegis her new turn-start shield.
// Terminal impacts have no next turn, even if a hero retained protection.
function boostTurnStart({heroes, opening}, fragment) {
  if (!opening) return null
  const activation = boostShield(heroes, fragment)
  if (activation) opening.sh = heroes.team.map(h => h.shield)
  return activation
}

// A selected challenge rule replaces the ward condition. Inspect the
// resolved cast before the bonus so it can never trigger itself.
function queryTrigger(heroes, fragment, previous, key, parts, rule) {
  if (fragment.id !== 'query' || fragment.triggeredAt !== null || !heroes.boss) return null
  if (rule) {
    if (heroes.boss >= previous.boss) return null
    if (rule === 'commit') {
      if (key !== undefined) return null
    } else {
      if (!parts?.some(p => p.type === 'hit' && p.amount > 0)) return null
      if (rule === 'join' && !Object.keys(previous.round.played).some(id => id !== cardOwner.get(key))) return null
      if (rule === 'delete' && (!previous.energy || heroes.energy !== 0)) return null
    }
  } else {
    // A support card can consume ward through a passive alone.
    if (previous.ward <= heroes.ward) return null
    if (parts && !parts.some(p => p.type === 'hit' && p.amount > 0 && !p.pierce)) return null
  }
  return {id: fragment.id, turn: heroes.turn, power: 3}
}

// B3 finishes the entire action, including Volt's shield-break check, first.
// Query changes the HP loss of that action without another hit or cast.
function actionBonus(heroes, fragment, previous, key, parts, state) {
  if (fragment.id === 'dashboard') return boostShield(heroes, fragment, previous, key, parts, state?.dashboardRule)
  const event = queryTrigger(heroes, fragment, previous, key, parts, state?.queryRule)
  if (!event) return null
  const damage = Math.min(heroes.boss, event.power)
  heroes.boss -= damage
  fragment.triggeredAt = event.turn
  return {...event, damage}
}

const distinctKeys = actions => new Set(actions.map(a => a.key)).size

function checkAudit({actions, triggeredAt}, heroes, finalLoss) {
  const {turn, boss} = heroes
  const ultimateSeen = checkAuditCasts(actions, heroes, finalLoss)
  const earned = distinctKeys(actions) >= 3
  // Only a killing cast can reach the threshold without awarding a shield.
  const lethalThird = !boss && !finalLoss && earned && distinctKeys(actions.slice(0, -1)) < 3
  if ((triggeredAt === turn && !earned) || (triggeredAt === null && earned && !lethalThird)) {
    throw new RangeError('Inconsistent Auditor history')
  }
  return ultimateSeen
}

// Keep repeats for the boss, count distinct keys only for the fragment.
// B3 has already committed the entire card or ultimate, including passives.
function auditorTrigger({fragment, heroes}, key) {
  const id = key === undefined ? heroes.usedBy : cardOwner.get(key)
  const owner = heroes.team.findIndex(h => h.id === id)
  const actions = fragment.actions.map(a => ({...a}))
  actions.push({owner, key: key ?? ultimateKey(id)})
  fragment.actions = actions
  if (fragment.triggeredAt !== null || !heroes.boss || distinctKeys(actions) !== 3) return null
  return {id: fragment.id, turn: heroes.turn, shield: 2}
}

function applyAuditShield({heroes, fragment}, event, rule) {
  const living = heroes.team.filter(h => h.hp > 0)
  const focus = rule && auditFocus(rule, heroes.team, fragment.actions)
  const shares = []
  for (const hero of living) {
    // Keep two points per survivor in total. Move one from each ally to the focus.
    const amount = focus ? (hero === focus ? living.length + 1 : 1) : event.shield
    if (!Number.isSafeInteger(hero.shield + amount)) throw new RangeError('Invalid shield total')
    hero.shield += amount
    if (focus) shares.push({target: hero.id, amount})
  }
  fragment.triggeredAt = event.turn
  if (focus) return {id: event.id, turn: event.turn, target: focus.id, shares}
  return {...event, targets: living.map(h => h.id)}
}

function afterAction(battle, heroes, key, parts) {
  const step = {heroes, fragment: {...battle.fragment}, activation: null}
  if (battle.opening) step.opening = structuredClone(battle.opening)
  if (step.fragment.id === 'hallucination') {
    rememberDraw(step, battle.heroes, parts)
    return step
  }
  if (step.fragment.id === 'auditor') {
    const event = auditorTrigger(step, key)
    if (event) step.activation = applyAuditShield(step, event)
    return step
  }
  step.activation = actionBonus(heroes, step.fragment, battle.heroes, key, parts)
  return step
}

// As in B3, keep the input for a preview and recompute on confirmation.
export function resolveFragmentCard(ledger, battle, key, parts) {
  checkBattle(ledger, battle)
  if (!Array.isArray(parts)) throw new RangeError('Expected ordered card effects')
  const heroes = resolveCard(battle.heroes, key, parts)
  return afterAction(battle, heroes, key, parts)
}

export function resolveFragmentUltimate(ledger, battle, id) {
  checkBattle(ledger, battle)
  return afterAction(battle, ultimate(battle.heroes, id))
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

// B6.1j · A draw is an extra batch from B3, never the deal or a mirror.
function checkDrawHistory({lastDraw, triggeredAt}, heroes) {
  if (lastDraw === null) return
  const {played, triggered} = heroes.round
  if (!played || typeof played !== 'object' || Array.isArray(played) || !Array.isArray(triggered) ||
      Object.entries(played).some(([id, n]) => !Number.isSafeInteger(n) || n < 1 ||
        !heroes.team.some(h => h.id === id && h.hp > 0))) throw new RangeError('Invalid draw source')
  const casts = Object.values(played).reduce((n, count) => n + count, 0)
  const oracle = heroes.team.some(h => h.id === 'oracle' && h.hp > 0)
  const extra = Number(oracle && heroes.usedBy === 'oracle')
  if (!lastDraw || triggeredAt !== null || !heroes.boss || !Number.isSafeInteger(casts) ||
      (oracle && !triggered.includes('oracle')) || !Number.isSafeInteger(lastDraw.sequence) ||
      lastDraw.sequence < 1 || lastDraw.sequence > casts + extra ||
      !Number.isSafeInteger(lastDraw.count) || lastDraw.count < 1 || lastDraw.count > limits.hand ||
      lastDraw.count > heroes.hand.length + casts || (!casts && lastDraw.count > 2)) {
    throw new RangeError('Invalid draw history')
  }
}

function rememberDraw({heroes, fragment}, previous, parts) {
  const prior = fragment.lastDraw
  fragment.lastDraw = heroes.boss && prior ? {...prior} : null
  if (fragment.triggeredAt !== null || !heroes.boss) return
  // B3 removes the cast card first. Only draw parts can then increase the
  // hand. Allocate actual gains in order and keep the last nonempty batch.
  let gained = heroes.hand.length - previous.hand.length + (parts ? 1 : 0)
  if (gained <= 0) return
  let count = gained
  if (parts) {
    for (const part of parts) {
      if (part.type !== 'draw' || !part.amount) continue
      count = Math.min(gained, part.amount)
      gained -= count
      if (!gained) break
    }
  }
  fragment.lastDraw = {sequence: (prior?.sequence ?? 0) + 1, count}
}

function repeatStatus(ledger, {heroes, fragment, opening}, request, effects, battleId) {
  if (!request || typeof request !== 'object' || Array.isArray(request) ||
      !['campaignId', 'turn', 'sequence', 'confirmed'].every(key => Object.hasOwn(request, key)) ||
      typeof request.campaignId !== 'string' || !request.campaignId || request.campaignId.trim() !== request.campaignId ||
      !Number.isSafeInteger(request.turn) || request.turn < 1 ||
      !Number.isSafeInteger(request.sequence) || request.sequence < 1 ||
      typeof request.confirmed !== 'boolean') throw new RangeError('Invalid draw request')
  if (battleId !== undefined) checkRequestBattleId(request)
  if (request.campaignId !== ledger.campaignId) return 'foreign-campaign'
  if (battleId !== undefined && request.battleId !== battleId) return 'stale-battle'
  if (fragment?.id !== 'hallucination') return 'not-equipped'
  if (request.turn !== heroes.turn) return 'stale-turn'
  if (!heroes.boss || !heroes.team.some(h => h.hp > 0)) return 'finished'
  if (fragment.triggeredAt !== null) return 'already-used'
  if (!fragment.lastDraw) return 'no-draw'
  if (fragment.lastDraw.sequence !== request.sequence) return 'stale-draw'
  // Inbox spam takes physical slots. Only B4 can validate opening discards.
  const spam = opening?.spam ?? 0
  if (!Number.isSafeInteger(spam) || spam < 0 || spam > limits.hand) throw new RangeError('Invalid spam count')
  const limit = spam && effects.discard !== undefined
    ? inboxIntent(opening, effects).hand.cardLimit : limits.hand - spam
  if (heroes.hand.length >= limit) return 'full-hand'
  if (!heroes.pile.length) return 'empty-pile'
  return Math.min(fragment.lastDraw.count, limit - heroes.hand.length, heroes.pile.length)
}

// Oracle has already reacted to the original draw. Move real cards without
// replaying the source, the discount or any other action triggers.
function applyRepeat(heroes, fragment, count) {
  const drawn = heroes.pile.splice(0, count)
  heroes.hand.push(...drawn)
  fragment.triggeredAt = heroes.turn
  fragment.lastDraw = null
  return {id: fragment.id, turn: heroes.turn, drawn}
}

export function repeatLastDraw(ledger, battle, request, effects = {}) {
  checkBattle(ledger, battle)
  const count = repeatStatus(ledger, battle, request, effects)
  if (typeof count === 'string') return {reason: count, count: 0, step: null}
  if (!request.confirmed) return {reason: 'preview', count, step: null}
  const {heroes, fragment, opening} = structuredClone(battle)
  const activation = applyRepeat(heroes, fragment, count)
  const step = {heroes, fragment, activation}
  if (opening) step.opening = opening
  return {reason: 'repeated', count, step}
}

function exchangeStatus(ledger, {heroes, fragment}, request, battleId) {
  if (request.campaignId !== ledger.campaignId) return 'foreign-campaign'
  if (battleId !== undefined && request.battleId !== battleId) return 'stale-battle'
  if (fragment?.id !== 'inbox') return 'not-equipped'
  if (!heroes.boss || !heroes.team.some(h => h.hp > 0)) return 'finished'
  if (heroes.turn !== 1) return 'expired'
  if (fragment.triggeredAt !== null) return 'already-used'
  checkDeal(heroes)
  if (!heroes.hand.includes(request.key)) return 'not-in-hand'
  if (!heroes.pile.length) return 'empty-pile'
  return request.confirmed ? 'exchanged' : 'preview'
}

function checkCardRequest(request, requireBattleId = false) {
  if (!request || typeof request !== 'object' || Array.isArray(request) ||
      !['campaignId', 'key', 'confirmed'].every(field => Object.hasOwn(request, field)) ||
      typeof request.campaignId !== 'string' || !request.campaignId ||
      request.campaignId.trim() !== request.campaignId ||
      typeof request.key !== 'string' || !request.key.trim() || typeof request.confirmed !== 'boolean') {
    throw new RangeError('Expected campaignId, card key and confirmation')
  }
  if (requireBattleId) checkRequestBattleId(request)
}

function checkRequestBattleId(request) {
  if (!Object.hasOwn(request, 'battleId') || typeof request.battleId !== 'string' ||
      !request.battleId || request.battleId !== request.battleId.trim()) {
    throw new RangeError('Expected the battle ID for the card choice')
  }
}

// Only modify the confirmed copy. A one-for-one exchange is neither a cast
// nor an extra draw, so it must not replay Oracle or consume Dashboard.
function applyExchange(heroes, fragment, outgoing, index = 0) {
  const [incoming] = heroes.pile.splice(index, 1)
  heroes.hand[heroes.hand.indexOf(outgoing)] = incoming
  heroes.pile.push(outgoing)
  if (heroes.round.discount === outgoing) heroes.round.discount = null
  fragment.triggeredAt = heroes.turn
  return {id: fragment.id, turn: heroes.turn, outgoing, incoming}
}

export function exchangeInboxCard(ledger, battle, request) {
  checkBattle(ledger, battle)
  checkCardRequest(request)
  const reason = exchangeStatus(ledger, battle, request)
  const step = {...structuredClone(battle), activation: null, reason}
  if (reason === 'exchanged') step.activation = applyExchange(step.heroes, step.fragment, request.key)
  return step
}

// B6.1h · Choose an unplayed card before seeing the boss response or deal.
// The request belongs to this turn even if the same key is dealt again.
function meetingStatus(ledger, {heroes, fragment}, request, battleId) {
  checkCardRequest(request, battleId !== undefined)
  if (!Object.hasOwn(request, 'turn') || !Number.isSafeInteger(request.turn) || request.turn < 1) {
    throw new RangeError('Expected the turn of the card choice')
  }
  if (request.campaignId !== ledger.campaignId) return 'foreign-campaign'
  if (battleId !== undefined && request.battleId !== battleId) return 'stale-battle'
  if (fragment?.id !== 'meeting') return 'not-equipped'
  if (request.turn !== heroes.turn) return 'stale-turn'
  if (!heroes.boss || !heroes.team.some(h => h.hp > 0)) return 'finished'
  if (fragment.triggeredAt !== null) return 'already-used'
  checkDeal(heroes)
  if (!heroes.hand.includes(request.key)) return 'not-in-hand'
  return request.confirmed ? 'confirmed' : 'preview'
}

// B7 supplies the ordinary opening deal for survivors. The selected key may
// have been reserved outside that deal or already be in the hand or pile.
// Keep every other key in order. Only later draws may reach the B3 cap of 7.
const openingSize = 5
function carryCard({hand, pile}, key) {
  const source = hand.includes(key) ? hand : pile
  const index = source.indexOf(key)
  if (index >= 0) source.splice(index, 1)
  hand.unshift(key)
  if (hand.length > openingSize) pile.unshift(hand.pop())
}

function checkOpeningDeal(next) {
  if (!next || typeof next !== 'object' || Array.isArray(next) ||
      !Array.isArray(next.hand ?? []) || !Array.isArray(next.pile ?? []) ||
      next.hand?.length > openingSize) throw new RangeError('Invalid opening deal')
}

function applyCarry(step, fragment, {key, turn}) {
  if (!step.opening) return 'finished'
  const owner = cardOwner.get(key)
  if (!step.heroes.team.some(h => h.id === owner && h.hp > 0)) return 'owner-fell'
  carryCard(step.heroes, key)
  fragment.triggeredAt = turn
  return 'carried'
}

// Use instead of resolveFragmentTurn for a requested carry. Only a non-null
// step has advanced combat. No pending selection is needed in a saved game.
export function resolveMeetingTurn(ledger, battle, model, opening, request, effects = {}, next = {}) {
  checkBattle(ledger, battle)
  const status = meetingStatus(ledger, battle, request)
  if (status !== 'confirmed') return {reason: status, step: null}
  checkOpeningDeal(next)
  const step = resolveFragmentTurn(ledger, battle, model, opening, effects, next)
  const reason = applyCarry(step, step.fragment, request)
  if (reason === 'carried') step.activation = {id: 'meeting', turn: request.turn, key: request.key}
  return {reason, step}
}

// B6.1k · Oprava odhadu. Spend one correction at turn end. Moving existing
// protection does not play a card, change the last actor or trigger a passive.
const correctionLimit = 4
function correctionStatus(ledger, {heroes, fragment}, request, battleId = fragment?.battleId, rule) {
  if (!request || typeof request !== 'object' || Array.isArray(request) ||
    !['campaignId', 'battleId', 'from', 'to', 'turn', 'amount', 'confirmed'].every(k => Object.hasOwn(request, k)) ||
    !['campaignId', 'battleId', 'from', 'to'].every(k =>
      typeof request[k] === 'string' && request[k] && request[k].trim() === request[k]) ||
    !Number.isSafeInteger(request.turn) || request.turn < 1 ||
    !Number.isSafeInteger(request.amount) || request.amount < 1 || request.amount > correctionLimit + Number(!!rule) ||
    typeof request.confirmed !== 'boolean') throw new RangeError('Invalid shield correction')
  if (request.campaignId !== ledger.campaignId) return 'foreign-campaign'
  if (fragment?.id !== 'corporate') return 'not-equipped'
  if (request.battleId !== battleId) return 'stale-battle'
  if (request.turn !== heroes.turn) return 'stale-turn'
  if (!heroes.boss || !heroes.team.some(h => h.hp > 0)) return 'finished'
  if (fragment.triggeredAt !== null) return 'already-used'
  const {from, to, amount} = request
  const source = heroes.team.find(h => h.id === from && h.hp > 0)
  const target = heroes.team.find(h => h.id === to && h.hp > 0)
  if (!source || !target || source === target) return 'invalid-target'
  if (!heroes.team.every(h => Number.isSafeInteger(h.shield) && h.shield >= 0) ||
      !Number.isSafeInteger(target.shield + amount)) throw new RangeError('Invalid shield total')
  if (amount > correctionLimit && !(rule === 'reserve' ? source.shield >= 8 :
      rule === 'bare' ? target.shield === 0 : target.hp * 2 <= target.max)) return 'condition-unmet'
  if (source.shield < amount) return 'insufficient-shield'
  return request.confirmed ? 'confirmed' : 'preview'
}

function prepareCorrection(battle, {from, to, amount, turn}) {
  const team = battle.heroes.team.map(h => ({
    ...h, shield: h.shield + (h.id === from ? -amount : h.id === to ? amount : 0)
  }))
  const shields = team.map(h => h.shield)
  const corrected = {...battle, heroes: {...battle.heroes, team}}
  return {corrected, shields, event: {id: 'corporate', turn, from, to, amount}}
}

// Instead of a second, editable hero action, commit the transfer and the
// ordinary B3/B4 response together. Only a non-null step has advanced combat.
export function resolveCorrectionTurn(ledger, battle, model, opening, request, effects, next) {
  checkBattle(ledger, battle)
  const reason = correctionStatus(ledger, battle, request)
  if (reason !== 'confirmed' && reason !== 'preview') return {reason, step: null}
  const {corrected, shields, event} = prepareCorrection(battle, request)
  if (reason === 'preview') return {reason, shields, step: null}
  const step = resolveFragmentTurn(ledger, corrected, model, opening, effects, next)
  step.fragment.triggeredAt = event.turn
  step.activation = event
  return {reason: 'corrected', shields, step}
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

// The counter lands after echo/reflection, against the remaining ward at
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

// B6.1g · Inspect newly applied team penalties after impact. A carried
// marker, the boss's own memory and changes to a deal are not new debuffs.
function sasTrigger(model, input, {after, next}) {
  if (model.sas) {
    for (const effect of ['macro', 'overflow', 'merged']) {
      if (input[effect] === null && after[effect] !== null) {
        return {effect, slot: after[effect], duration: effect === 'macro' ? 2 : 1}
      }
    }
  }
  // Starting energy is applied before the first combo can be played.
  if (model.dashboard && next.energyPenalty > 0) return {effect: 'energyPenalty', duration: 1}
  if (model.dashboard && next.blockFirstCombo) return {effect: 'blockFirstCombo', duration: 1}
  // Read the upcoming fee without asking B4 to generate a new mirror puzzle.
  if (model.hallucination && !after.paid) {
    const {cycle} = model.hallucination
    if (cycle[(after.turn - 1) % cycle.length].extra > 0) return {effect: 'surcharge', duration: 1}
  }
  return null
}

function shortenPenalty(fragment, model, input, result, rule) {
  if (result.outcome !== 'active') return null
  const {after, next} = result
  const turn = input.turn
  if (fragment.triggeredAt !== null) {
    // The first Macro tick has already hit its original slot. Expire the
    // marker before the merge check, without clearing the new surcharge.
    if (!rule && model.sas && fragment.triggeredAt === turn - 1 && input.macro !== null) {
      after.macro = null
    }
    return null
  }
  const event = sasTrigger(model, input, result)
  if (!event || !acceptsPenalty(rule, event.effect)) return null
  // The dedicated repeat option clears both ticks. The default keeps one.
  if (rule === 'repeat') after.macro = null
  if (event.effect === 'overflow' || event.effect === 'merged') after[event.effect] = null
  if (event.effect === 'energyPenalty') next.energyPenalty = 0
  if (event.effect === 'blockFirstCombo') next.blockFirstCombo = false
  if (event.effect === 'surcharge') after.paid = true
  return {id: fragment.id, turn, ...event, remaining: rule === 'repeat' ? 0 : event.duration - 1}
}

function checkReturnModel(bossId, model) {
  const compatible = (bossId === 'hydra' && model.resolve === hydra21) ||
    (bossId === 'keeper' && model.resolve === keeper21)
  if (!model[bossId] && !compatible) throw new RangeError('Wrong boss for challenge return')
}

export function resolveFragmentTurn(ledger, battle, model, opening, effects, next) {
  checkBattle(ledger, battle)
  const {heroes, fragment} = battle
  if (fragment.id === 'corporate') checkReturnModel(fragment.bossId, model)
  const {activations, ...step} = resolveImpact(heroes, [fragment], model, opening, effects, next)
  const activation = activations[0] ?? null
  const triggeredAt = activation?.turn ?? fragment.triggeredAt
  const battleAfter = {...step, fragment: {...fragment, turn: step.heroes.turn, triggeredAt}, activation}
  if (fragment.id === 'hallucination') battleAfter.fragment.lastDraw = null
  if (fragment.id === 'auditor') {
    battleAfter.fragment.actions = step.opening ? [] : structuredClone(fragment.actions)
  }
  battleAfter.activation ??= boostTurnStart(step, battleAfter.fragment)
  return battleAfter
}

// One B4 result, even when several fragments are equipped. Apply counters
// before B3 decides whether to advance the turn, heal or deal again.
function resolveImpact(heroes, fragments, model, opening, effects = {}, next, state) {
  const activations = []
  const hydra = fragments.find(f => f.id === 'hydra')
  const sas = fragments.find(f => f.id === 'sas')
  const audit = model.auditor && fragments.find(f => f.id === 'auditor')
  if (audit) {
    // Both layers inspect the same casts, never a concatenation of logs.
    const supplied = effects?.actions
    const {actions} = audit
    if (supplied !== undefined && (!Array.isArray(supplied) || supplied.length !== actions.length ||
        actions.some((a, i) => a.owner !== supplied[i]?.owner || a.key !== supplied[i]?.key))) {
      throw new RangeError('Conflicting Auditor actions')
    }
    effects = {...effects, actions}
  }
  const adapter = {
    resolve(input, modifiers) {
      const result = model.resolve(input, modifiers)
      // The counter may end combat. Only a surviving penalty can spend SAS,
      // regardless of the order in which the player equipped the fragments.
      const counter = hydra && hydraTrigger(hydra, heroes.turn, result, state?.hydraRewards)
      if (counter) activations.push(applyCounter(model, result, counter))
      const penalty = sas && shortenPenalty(sas, model, input, result, state?.sasRule)
      if (penalty) activations.push(penalty)
      return result
    }
  }
  const step = resolveBossTurn(heroes, adapter, opening, effects, next)
  // Keep the original B3 inputs for challenge validation before the active
  // turn forgets its casts. The fragment and the boss share one ordered list.
  if (state && model.auditor && step.result.strike) {
    step.audit = {
      actions: (effects.actions ?? []).map(({owner, key}) => ({owner, key})),
      played: {...heroes.round.played}, sh: heroes.team.map(h => h.shield),
      openingLife: [...(opening.openingLife ?? opening.life)],
      weak: opening.weak ?? false, weakPower: effects.weakPower ?? 3, redirect: effects.redirect ?? null
    }
  }
  if (state && (model.hallucination || model.corporate) && step.result.strike && (effects.actions || effects.puzzle)) {
    step.evidence = capture(heroes, opening, effects)
  }
  return {...step, activations}
}

// B6.1m–u · The confirmed loadout and a unique attempt ID live outside the
// battle save. restoreLoadout restricts Corporate to owned challenge returns.
export function checkedSetup(setup) {
  const {campaignId, capacity, selected} = restoreLoadout(setup, setup?.loadout)
  const {battleId, encounter} = setup
  if (typeof battleId !== 'string' || !battleId || battleId !== battleId.trim() ||
      (encounter && battleId !== encounter.battleId)) {
    throw new RangeError('Invalid loadout battle ID')
  }
  const identity = {campaignId, capacity, battleId, bossId: encounter?.bossId ?? null, selected}
  const options = claimedOptions(setup, selected)
  if (options.length) identity.options = options
  for (const [field, goals] of [['dashboardRule', dashboardChallenges], ['queryRule', queryChallenges],
    ['sasRule', sasChallenges], ['meetingRule', meetingChallenges], ['auditorRule', auditorChallenges],
    ['corporateRule', corporateChallenges], ['hallucinationRule', hallucinationChallenges]]) {
    if (setup[field] === undefined) continue
    const goal = goals.find(g => g.rule === setup[field])
    if (!goal || !options.includes(goal.id)) throw new RangeError('Unavailable fragment rule')
    identity[field] = goal.rule
  }
  if (setup.keeperTurn !== undefined) {
    if (!selected.includes('keeper') || (setup.keeperTurn !== 1 &&
        !keeperTurns(setup.ledger, setup.challenges).includes(setup.keeperTurn))) {
      throw new RangeError('Unavailable Keeper turn')
    }
    if (setup.keeperTurn !== 1) identity.keeperTurn = setup.keeperTurn
  }
  if (selected.includes('hydra') && setup.challenges !== undefined) {
    const rewards = hydraRewards(setup)
    if (rewards.length) identity.hydraRewards = rewards
  }
  return identity
}

export function beginLoadoutBattle(setup, party, options) {
  const {selected, ...identity} = checkedSetup(setup)
  const heroes = begin(party, options)
  const fragments = selected.map(id => {
    const fragment = {id, triggeredAt: null}
    if (id === 'auditor') Object.assign(fragment, {actions: [], ultimateAt: null})
    if (id === 'hallucination') fragment.lastDraw = null
    return fragment
  })
  const activations = fragments.map(f => activateStart(f, heroes, identity.keeperTurn)).filter(Boolean)
  return {heroes, state: {...identity, turn: heroes.turn, fragments}, activations}
}

function validTrigger({id, triggeredAt: used}, {state, heroes, opening, result}) {
  if (id === 'keeper') {
    const due = state.keeperTurn ?? 1
    return used === (state.turn < due ? null : due)
  }
  if (id === 'inbox') return used === null || used === 1
  const recorded = Number.isSafeInteger(used) && used > 0
  if (id === 'dashboard' || id === 'query' || id === 'auditor' || id === 'hallucination') {
    return used === null || (recorded && used <= state.turn)
  }
  // Both need combat to continue past the impact turn.
  if (id === 'sas' || id === 'meeting') return used === null || (recorded && used < state.turn)
  // The transfer is spent before impact, including on a terminal turn.
  if (id === 'corporate') {
    if (used === null || (recorded && used < state.turn)) return true
    const alive = heroes.team.some(h => h.hp > 0)
    const outcome = heroes.boss ? (alive ? 'active' : 'loss') : (alive ? 'win' : 'draw')
    return used === state.turn && opening === null && outcome !== 'active' &&
      result?.outcome === outcome && result.after?.turn === used
  }
  // Hydra fires on the first complete block with combat still active.
  // A lethal counter leaves B3 on the impact turn.
  if (used === null) return !(result?.outcome === 'active' && result.fullBlocks > 0)
  if (recorded && used < state.turn) return true
  return used === state.turn && heroes.boss === 0 && opening === null &&
    result?.outcome === 'win' && result.fullBlocks > 0
}

function checkLoadoutAudit(fragment, {heroes, opening, result, state}) {
  const ended = opening === null && ['win', 'draw', 'loss'].includes(result?.outcome)
  if (ended && (heroes.boss && heroes.team.some(h => h.hp > 0) || !Array.isArray(result.loss))) {
    throw new RangeError('Invalid terminal Auditor result')
  }
  const seen = checkAudit(fragment, heroes, ended ? result.loss : undefined)
  const dashboard = state.fragments.find(f => f?.id === 'dashboard')
  if (dashboard && fragment.triggeredAt !== null &&
      (dashboard.triggeredAt === null || dashboard.triggeredAt > fragment.triggeredAt)) {
    throw new RangeError('Missing Dashboard boost on Auditor shield')
  }
  // B3 remembers who used the ultimate for the entire fight. Its turn lets
  // us detect both a missing cast and a replay in a subsequent turn.
  const {ultimateAt} = fragment
  const valid = heroes.usedBy === null ? ultimateAt === null :
    Number.isSafeInteger(ultimateAt) && ultimateAt > 0 && ultimateAt <= heroes.turn &&
    heroes.team.some(h => h.id === heroes.usedBy)
  if (!valid || seen !== (ultimateAt === heroes.turn)) throw new RangeError('Invalid Auditor ultimate history')
}

function checkLoadoutBattle(setup, battle) {
  const {selected, campaignId, capacity, battleId, bossId, keeperTurn, dashboardRule, queryRule, sasRule,
    meetingRule, auditorRule, options, hydraRewards: expected} = checkedSetup(setup)
  const {state, heroes, opening, activations = []} = battle ?? {}
  const actual = state?.hydraRewards
  if (options ? !Array.isArray(state?.options) || state.options.length !== options.length ||
    options.some((id, i) => state.options[i] !== id) : state?.options !== undefined) {
    throw new RangeError('Mismatched challenge options')
  }
  if (expected ? !Array.isArray(actual) || actual.length !== expected.length ||
    expected.some((id, i) => actual[i] !== id) : actual !== undefined) {
    throw new RangeError('Mismatched Hydra rewards')
  }
  if (!state || state.campaignId !== campaignId || state.battleId !== battleId || state.keeperTurn !== keeperTurn ||
      state.bossId !== bossId || state.capacity !== capacity ||
      state.dashboardRule !== dashboardRule || state.queryRule !== queryRule || state.sasRule !== sasRule ||
      state.corporateRule !== setup.corporateRule || state.hallucinationRule !== setup.hallucinationRule || state.meetingRule !== meetingRule || state.auditorRule !== auditorRule ||
      !Number.isSafeInteger(state.turn) || state.turn < 1 ||
      state.turn !== heroes?.turn || (opening != null && opening.turn !== state.turn) ||
      ![heroes.energy, heroes.boss, heroes.ward, heroes.charge].every(n => Number.isSafeInteger(n) && n >= 0) ||
      heroes.charge > limits.charge || !Array.isArray(heroes.team) || !heroes.team.length ||
      !heroes.round || !Array.isArray(heroes.fire) ||
      !Array.isArray(state.fragments) || state.fragments.length !== selected.length) {
    throw new RangeError('Mismatched loadout battle')
  }
  checkTotals(heroes)
  // B3 keeps cards belonging to fallen heroes on the terminal impact.
  if (heroes.boss && heroes.team.some(h => h.hp > 0)) checkDeal(heroes)
  for (const [i, id] of selected.entries()) {
    const fragment = state.fragments[i]
    if (fragment?.id !== id) throw new RangeError('Mismatched loadout fragment')
    if (!validTrigger(fragment, battle)) throw new RangeError('Invalid loadout trigger history')
    if (id === 'auditor') checkLoadoutAudit(fragment, battle)
    if (id === 'hallucination') {
      // Cast counts can coincide across turns. A saved draw must belong to this one.
      if (fragment.lastDraw && fragment.lastDraw.turn !== state.turn) throw new RangeError('Stale draw history')
      checkDrawHistory(fragment, heroes)
    }
  }
  // Reports may be omitted on restore, but cannot contradict the saved triggers.
  if (!Array.isArray(activations) || new Set(activations.map(e => e?.id)).size !== activations.length || activations.some(event =>
    !Number.isSafeInteger(event?.turn) ||
    !state.fragments.some(f => f.id === event.id && f.triggeredAt === event.turn))) {
    throw new RangeError('Conflicting loadout activation')
  }
}

export function restoreLoadoutBattle(setup, saved) {
  checkLoadoutBattle(setup, saved)
  return structuredClone(saved)
}

// B6.1o · A preview reveals no card. Recheck the attempt and the current
// deal on confirmation. Keep B4's opening hand separate from the live hand.
export function exchangeLoadoutCard(setup, battle, request) {
  checkLoadoutBattle(setup, battle)
  checkCardRequest(request, true)
  const index = battle.state.fragments.findIndex(f => f.id === 'inbox')
  const current = {heroes: battle.heroes, fragment: battle.state.fragments[index]}
  const reason = exchangeStatus(setup.ledger, current, request, setup.battleId)
  if (reason !== 'exchanged' && reason !== 'preview') return {reason, step: null}
  let position = 0
  if (request.route !== undefined) {
    const goal = inboxChallenges.find(g => g.route === request.route)
    if (!goal || !battle.state.options?.includes(goal.id)) return {reason: 'locked-route', step: null}
    if (reason === 'preview') return {reason, step: null}
    const price = printedCost.get(request.key)
    const direction = {cheaper: -1, equal: 0, dearer: 1}[goal.route]
    position = battle.heroes.pile.findIndex(k => Math.sign(printedCost.get(k) - price) === direction)
    if (position < 0) return {reason: 'no-match', step: null}
  }
  if (reason === 'preview') return {reason, step: null}

  const step = structuredClone(battle)
  step.activations = [applyExchange(step.heroes, step.state.fragments[index], request.key, position)]
  return {reason, step}
}

// B6.1t · Confirm against the latest real draw and the current pile. An
// intervening Inbox exchange can change the next cards without being a draw.
export function repeatLoadoutDraw(setup, battle, request, effects = {}) {
  checkLoadoutBattle(setup, battle)
  const index = battle.state.fragments.findIndex(f => f.id === 'hallucination')
  const current = {heroes: battle.heroes, opening: battle.opening, fragment: battle.state.fragments[index]}
  const count = repeatStatus(setup.ledger, current, request, effects, setup.battleId)
  if (typeof count === 'string') return {reason: count, count: 0, step: null}
  if (!request.confirmed) return {reason: 'preview', count, step: null}
  const step = structuredClone(battle)
  reorderDraw(step.heroes.pile, step.state.hallucinationRule)
  step.activations = [applyRepeat(step.heroes, step.state.fragments[index], count)]
  return {reason: 'repeated', count, step}
}

// One resolved B3 action may grant a shield and damage a ward. Record both
// bonuses independently, preserving the original announcement for B4.
function checkTotals(heroes) {
  const valid = n => Number.isSafeInteger(n) && n >= 0
  if (!valid(heroes.energy) || heroes.team.some(h => !valid(h.shield) || !valid(h.hp) ||
      !valid(h.max) || !h.max || h.hp > h.max)) throw new RangeError('Invalid loadout totals')
}

function actionStep(battle, heroes, key, parts) {
  checkTotals(heroes)
  const step = {heroes, state: structuredClone(battle.state), activations: []}
  if (battle.opening) step.opening = structuredClone(battle.opening)
  for (const fragment of step.state.fragments) {
    const event = actionBonus(heroes, fragment, battle.heroes, key, parts, step.state)
    if (event) step.activations.push(event)
  }
  // B6.1s · Count the whole cast after Query can end combat. A shield from
  // the cast itself has first claim on Dashboard, then the team award.
  const fragment = step.state.fragments.find(f => f.id === 'auditor')
  if (fragment) {
    if (key === undefined) fragment.ultimateAt = heroes.turn
    const event = auditorTrigger({heroes, fragment}, key)
    if (event) {
      step.activations.push(applyAuditShield({heroes, fragment}, event, step.state.auditorRule))
      const dashboard = step.state.fragments.find(f => f.id === 'dashboard')
      const bonus = boostShield(heroes, dashboard, battle.heroes, undefined, undefined, step.state.dashboardRule)
      if (bonus) step.activations.push(bonus)
    }
  }
  const mirror = step.state.fragments.find(f => f.id === 'hallucination')
  if (mirror) {
    rememberDraw({heroes, fragment: mirror}, battle.heroes, parts)
    if (mirror.lastDraw) mirror.lastDraw.turn = heroes.turn
  }
  return step
}

// B8 · B7 has already paid for this confirmed action in B3, including
// special targeting and price. Apply its fragment effects exactly once.
export function afterModelAction(setup, battle, heroes, key, parts) {
  checkLoadoutBattle(setup, battle)
  if (heroes.turn !== battle.heroes.turn || heroes === battle.heroes ||
      (key !== undefined && !Array.isArray(parts))) throw new RangeError('Invalid confirmed action')
  return actionStep(battle, heroes, key, parts)
}

export function resolveLoadoutCard(setup, battle, key, parts) {
  checkLoadoutBattle(setup, battle)
  if (!Array.isArray(parts)) throw new RangeError('Expected ordered card effects')
  return actionStep(battle, resolveCard(battle.heroes, key, parts), key, parts)
}

export function resolveLoadoutUltimate(setup, battle, id) {
  checkLoadoutBattle(setup, battle)
  return actionStep(battle, ultimate(battle.heroes, id))
}

function advanceLoadoutTurn(battle, model, opening, effects, next) {
  const state = structuredClone(battle.state)
  if (state.bossId) checkReturnModel(state.bossId, model)
  const step = resolveImpact(battle.heroes, state.fragments, model, opening, effects, next, state)
  state.turn = step.heroes.turn
  const audit = state.fragments.find(f => f.id === 'auditor')
  if (audit && step.opening) audit.actions = []
  const mirror = state.fragments.find(f => f.id === 'hallucination')
  if (mirror) mirror.lastDraw = null
  for (const event of step.activations) {
    state.fragments.find(f => f.id === event.id).triggeredAt = event.turn
  }
  return {...step, state}
}

function applyTurnStart(step) {
  checkTotals(step.heroes)
  const {keeperTurn, fragments} = step.state
  if (step.opening && keeperTurn === step.heroes.turn) {
    const keeper = fragments.find(f => f.id === 'keeper')
    const event = activateStart(keeper, step.heroes, keeperTurn)
    step.opening.e = step.heroes.energy
    step.activations.push(event)
  }
  const dashboard = step.state.fragments.find(f => f.id === 'dashboard')
  const bonus = boostTurnStart(step, dashboard)
  if (bonus) step.activations.push(bonus)
  return step
}

export function resolveLoadoutTurn(setup, battle, model, opening, effects, next) {
  checkLoadoutBattle(setup, battle)
  return applyTurnStart(advanceLoadoutTurn(battle, model, opening, effects, next))
}

function loadoutMeetingStatus(setup, battle, request) {
  const fragment = battle.state.fragments.find(f => f.id === 'meeting')
  return meetingStatus(setup.ledger, {heroes: battle.heroes, fragment}, request, setup.battleId)
}

// The old turn's carry follows the impact and precedes Dashboard's new-turn shield.
function finishLoadoutCarry(step, request, previous) {
  const fragment = step.state.fragments.find(f => f.id === 'meeting')
  const reason = applyCarry(step, fragment, request)
  if (reason !== 'carried') return reason
  const {turn, key} = request
  const event = {id: 'meeting', turn, key}
  const owner = cardOwner.get(key)
  const rule = step.state.meetingRule
  if (rule && protectCarry(rule, owner, previous.round.played, step.result.fullBlocks)) {
    const hero = step.heroes.team.find(h => h.id === owner)
    hero.shield += 2
    step.opening.sh = step.heroes.team.map(h => h.shield)
    Object.assign(event, {target: owner, shield: 2})
  }
  step.activations.push(event)
  return reason
}

// B6.1r · Recheck the live hand after any exchange or cast.
export function resolveLoadoutMeetingTurn(setup, battle, model, opening, request, effects = {}, next = {}, dealSurvivors) {
  checkLoadoutBattle(setup, battle)
  const status = loadoutMeetingStatus(setup, battle, request)
  if (status !== 'confirmed') return {reason: status, step: null}
  checkOpeningDeal(next)
  const step = advanceLoadoutTurn(battle, model, opening, effects, next)
  // A deterministic B7 deal depends on who survived this very impact.
  dealSurvivors?.(step)
  const reason = finishLoadoutCarry(step, request, battle.heroes)
  return {reason, step: applyTurnStart(step)}
}

// B6.1u · An optional Meeting key shares the attempt, turn and confirmation
// with the correction. Reject either invalid choice before resolving combat.
export function resolveLoadoutCorrectionTurn(setup, battle, model, opening, request, effects = {}, next = {}, dealSurvivors) {
  checkLoadoutBattle(setup, battle)
  const fragment = battle.state.fragments.find(f => f.id === 'corporate')
  const reason = correctionStatus(setup.ledger, {heroes: battle.heroes, fragment}, request, setup.battleId, battle.state.corporateRule)
  if (reason !== 'confirmed' && reason !== 'preview') return {reason, step: null}
  const wantsCarry = Object.hasOwn(request, 'key')
  if (wantsCarry) {
    const status = loadoutMeetingStatus(setup, battle, request)
    if (status !== 'confirmed' && status !== 'preview') return {reason: status, step: null}
  }
  const {corrected, shields, event} = prepareCorrection(battle, request)
  if (reason === 'preview') return {reason, shields, step: null}
  if (wantsCarry) checkOpeningDeal(next)
  const step = advanceLoadoutTurn(corrected, model, opening, effects, next)
  step.state.fragments.find(f => f.id === 'corporate').triggeredAt = event.turn
  step.activations.unshift(event)
  dealSurvivors?.(step)
  const carry = wantsCarry ? finishLoadoutCarry(step, request, battle.heroes) : null
  return {reason: 'corrected', shields, carry, step: applyTurnStart(step)}
}
