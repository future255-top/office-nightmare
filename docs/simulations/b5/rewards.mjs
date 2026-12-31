// B5.1a · One campaign, one independent rule. The caller supplies battle
// outcomes and the combat slots, before the next rescue or team selection.
import {validTeam, validUnlock, replayPurchases, resolvePurchase, teamDeck, kitchenCards} from './purchases.mjs'
import {kitchenAfter} from '../k29-injury.mjs'
import {byId, cardsForHero} from '../b2-cards.mjs'
import {eligiblePoints, pendingChoice, validPolicy} from './eligibility.mjs'
import {initialHealth, validHealth, recoverVictory} from './recovery.mjs'
import {ordersMatch, returnPlan, sameSlots, validEntry} from './returns.mjs'

const validCampaign = n => Number.isSafeInteger(n) && n > 0
const validMode = mode => mode === 'choice' || mode === 'points'

export function createRewards(campaignNo, mode) {
  if (!validCampaign(campaignNo) || !validMode(mode)) throw new TypeError('Invalid campaign or reward mode')
  return {campaignNo, mode, points: 0, wins: []}
}

// Keep reward-only comparisons available. Enable HP tracking once, before
// the first win, so opening the same campaign cannot refill injured heroes.
export function withHealth(state, reserves = []) {
  if (!readState(state) || state.wins.length || state.health) {
    throw new TypeError('Expected a fresh campaign without health')
  }
  return {...structuredClone(state), health: initialHealth(reserves)}
}

// These are deltas. Only points carry over. A past offer in the history
// documents its origin and never increases the next choice.
function firstWin(mode, boss) {
  const kind = boss === 10 ? 'finale' : kitchenAfter(boss) ? 'kitchen' : 'ordinary'
  const basis = mode === 'points' ? 'proposal' : boss <= 2 ? 'v21' : 'assumption'
  const offers = kind === 'ordinary' && mode === 'choice' ? 1 : 0
  const points = kind === 'ordinary' && mode === 'points' ? 2 : 0
  return {kind, basis, offers, points}
}

const sourceFields = ['campaignNo', 'boss', 'seed', 'participants']
const eventFields = [...sourceFields, 'type', 'outcome']
const winFields = [...sourceFields, 'kind', 'basis', 'offers', 'points']

function hasFields(value, fields) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === fields.length && fields.every(key => Object.hasOwn(value, key))
}

function validSource({campaignNo, boss, seed, participants}) {
  return validCampaign(campaignNo) && Number.isInteger(boss) && boss >= 1 && boss <= 10 &&
    Number.isInteger(seed) && seed > 0 && seed <= 0xffffffff &&
    validTeam(participants)
}

function validKitchen(choice) {
  if (choice?.kind === 'heal') return hasFields(choice, ['kind'])
  return choice?.kind === 'II' && hasFields(choice, ['kind', 'cardId']) && byId.has(choice.cardId)
}

// A completed stop belongs to exactly one win. Its team must be the one
// entering the next fight, including after the active entry has been cleared.
function validStop(state, i) {
  const win = state.wins[i]
  const next = state.wins[i + 1]
  if (!Object.hasOwn(win, 'kitchen')) return !next && !state.entry
  const stop = win.kitchen
  if (!hasFields(stop, ['team', 'choice']) || !validKitchen(stop.choice)) return false
  if (next && next.boss !== win.boss + 1) return false
  const team = next ? next.participants : state.entry?.team
  return validTeam(team) && sameSlots(stop.team, team)
}

// Validate JSON restores before accepting another result. Never fall back
// to an empty history when a campaign or its unspent total is inconsistent.
function readState(state) {
  const fields = ['campaignNo', 'mode', 'points', 'wins']
  const shopping = state != null && Object.hasOwn(state, 'shop')
  if (shopping) fields.push('shop')
  const tracking = state != null && Object.hasOwn(state, 'health')
  if (tracking) fields.push('health')
  const locked = state != null && Object.hasOwn(state, 'entry')
  if (locked) fields.push('entry', 'transfer')
  if (state?.mode === 'choice' && Object.hasOwn(state, 'claims')) {
    if (!Array.isArray(state.claims)) return null
    fields.push('claims')
  }
  if (!hasFields(state, fields) || (shopping && state.mode !== 'points')) return null
  const {campaignNo, mode, wins} = state
  if (!validCampaign(campaignNo) || !validMode(mode) || !Array.isArray(wins) || wins.length > 10) return null
  const seen = new Set()
  let total = 0
  for (const [i, win] of wins.entries()) {
    const kitchen = tracking && win?.kind === 'kitchen'
    const keys = kitchen && Object.hasOwn(win, 'kitchen') ? [...winFields, 'kitchen'] : winFields
    if (!hasFields(win, keys) || !validSource(win) || (kitchen && !validStop(state, i)) ||
        win.campaignNo !== campaignNo || seen.has(win.boss)) return null
    if (tracking && win.kind === 'finale' && i !== wins.length - 1) return null
    const expected = firstWin(mode, win.boss)
    if (Object.keys(expected).some(key => win[key] !== expected[key])) return null
    seen.add(win.boss)
    total += expected.points
  }
  if (tracking && !validHealth(state.health, wins)) return null
  const book = tracking || shopping || mode === 'choice' ? replayPurchases(state, total) : {points: total}
  if (!book || book.points !== state.points) return null
  if (locked) {
    if (!validEntry(state)) return null
    if (mode === 'choice' && pendingChoice(book) !== null &&
        listOptions(state, state.entry.team, book).options.length) return null
  }
  return book
}

export function applyBattle(state, event, report) {
  if (!readState(state)) return {state: null, result: null, reason: 'invalid-state'}
  const next = structuredClone(state)
  const skip = reason => ({state: next, result: null, reason})

  if (!hasFields(event, eventFields) || !validSource(event) ||
      !['preview', 'confirm'].includes(event.type) ||
      !['active', 'loss', 'draw', 'win'].includes(event.outcome)) return skip('invalid-event')
  if (event.campaignNo !== next.campaignNo) return skip('campaign-mismatch')
  if (event.type === 'preview') return skip('preview')
  if (event.outcome !== 'win') return skip(event.outcome)

  // A different deal or line-up must not create another first victory.
  const {campaignNo, boss, seed, participants} = event
  if (next.wins.some(win => win.boss === boss)) return skip('repeat-win')
  const last = next.wins.at(-1)
  if (next.health && last?.kind === 'finale') return skip('campaign-ended')
  if (next.health && last?.kind === 'kitchen' && !next.entry) return skip('kitchen-required')
  // Validate both halves before issuing either HP or a reward.
  const recovery = next.health && recoverVictory(next.health, event, report)
  if ((next.health || report !== undefined) && !recovery) return skip('invalid-report')
  if (next.entry) {
    if (boss !== next.entry.boss + 1 || !sameSlots(participants, next.entry.team)) {
      return skip('entry-mismatch')
    }
    delete next.entry
    delete next.transfer
  } else if (next.health && last?.kind === 'ordinary') {
    // Standalone recovery studies may supply an unpaid, legal party only
    // when it needs no transfer. Never let a win bypass a forced payment.
    const plan = returnPlan(next, participants, 'model')
    if (!plan || plan.emergency.length) return skip('team-required')
  }
  const result = firstWin(next.mode, boss)
  next.wins.push({campaignNo, boss, seed, participants: [...participants], ...result})
  next.points += result.points
  if (recovery) {
    next.health = recovery.health
    result.recovery = recovery.changes
  }
  return {state: next, result, reason: 'first-win'}
}

// Attach the III unlock and savings rules to an unspent B5.1a run.
// A choice is not currency. Opening a second shop would erase prior costs.
export function openShop(state, unlock, policy = 'origin') {
  if (!readState(state) || state.mode !== 'points' || state.shop || state.entry || !validUnlock(unlock) || !validPolicy(policy)) {
    throw new TypeError('Expected an unspent points campaign, tier III rule and savings policy')
  }
  return {...structuredClone(state), shop: {unlock, policy, orders: []}}
}

export function deckFor(state, team) {
  const book = readState(state)
  if (!book?.slots) throw new TypeError('Invalid shop state')
  return teamDeck(book.slots, team)
}

function transact(state, order, type, choice, boss) {
  const book = readState(state)
  if (!book) return {state: null, result: null, reason: 'invalid-state'}
  const next = structuredClone(state)
  const skip = reason => ({state: next, result: null, reason})
  if (state.entry) return skip('team-locked')
  if (state.health && state.wins.at(-1)?.kind === 'kitchen') return skip('kitchen')
  if (choice) {
    const pending = state.mode === 'choice' ? pendingChoice(book) : null
    if (pending === null) return skip('no-choice')
    if (boss !== pending) return skip('stale-choice')
  } else if (!next.shop) return skip('shop-closed')
  if (type !== 'preview' && type !== 'confirm') return skip('invalid-action')
  const step = resolvePurchase(book, order)
  if (!step.result) return skip(step.reason)
  if (type === 'preview') return {state: next, result: step.result, reason: 'preview'}

  const entries = choice ? (next.claims ??= []) : next.shop.orders
  entries.push({after: next.wins.length, order: structuredClone(order)})
  next.points = step.points
  return {state: next, result: step.result, reason: choice ? 'claimed' : 'purchased'}
}

export function buyCard(state, order, type) {
  return transact(state, order, type, false)
}

// Bind the one immediate choice to its boss. A late confirmation from
// Hydra must never spend Keeper's offer, even for the same card and team.
export function claimChoice(state, boss, order, type) {
  return transact(state, order, type, true, boss)
}

// Use the same checks for the displayed options, confirmation and reload.
// The caller supplies the current legal B3 team, including any substitutions.
export function rewardOptions(state, team) {
  const book = readState(state)
  if (!book?.slots || !validTeam(team)) throw new TypeError('Invalid reward state or team')
  if (state.entry) return {boss: null, options: [], available: {}, reason: 'team-locked'}
  if (state.health && state.wins.at(-1)?.kind === 'kitchen') {
    return {boss: null, options: [], available: {}, reason: 'kitchen'}
  }
  if (state.mode === 'points' && !state.shop) {
    return {boss: null, options: [], available: {}, reason: 'shop-closed'}
  }
  return listOptions(state, team, book)
}

// A fallen hero may be selected after rest even when a substitute exists.
// Card choices use the untreated lineup and the current deck, including swaps.
export function kitchenOptions(state, team) {
  const book = readState(state)
  if (!book || !validTeam(team)) throw new TypeError('Invalid kitchen state or team')
  const last = state.wins.at(-1)
  if (last?.kind !== 'kitchen' || state.entry || !returnPlan(state, team, 'model', true)) return []
  const options = [{kind: 'heal'}]
  if (returnPlan(state, team, 'model')) {
    for (const cardId of kitchenCards(book.slots, last, team)) options.push({kind: 'II', cardId})
  }
  return options
}

function listOptions(state, team, book) {
  const choice = state.mode === 'choice'
  const boss = choice ? pendingChoice(book) : null
  const options = []
  const available = {}
  if (book.wins.some(w => w.kind === 'finale')) {
    return {boss: null, options, available, reason: 'campaign-ended'}
  }
  if (choice && boss === null) return {boss, options, available, reason: 'no-choice'}
  function consider(card) {
    const order = {campaignNo: state.campaignNo, team: [...team], ...card}
    const step = resolvePurchase(book, order)
    if (step.result) options.push({order, result: step.result})
  }
  for (const id of team) {
    const slots = book.slots.filter(slot => byId.get(slot.id).heroId === id)
    if (!choice) available[id] = eligiblePoints(book, id)
    if (!choice && !available[id]) continue
    const extra = cardsForHero(id).find(c => c.kind === 'additional')
    for (const slot of slots) {
      if (slot.tier !== 'III') {
        consider({cardId: slot.id, tier: slot.tier === 'I' ? 'II' : 'III'})
      }
      consider({cardId: extra.id, tier: 'I', replace: slot.id})
    }
  }
  const reason = options.length ? 'available' :
    !choice && state.points === 0 ? 'insufficient-points' : 'no-eligible-card'
  return {boss, available, options, reason}
}

// Confirm the party, any orders for this stop and the HP transfer together.
// All work is staged on copies. A late invalid order cancels the entire batch.
export function prepareTeam(state, request) {
  const book = readState(state)
  if (!book) return {state: null, result: null, reason: 'invalid-state'}
  const skip = reason => ({state: structuredClone(state), result: null, reason})
  if (!request || typeof request !== 'object' || Array.isArray(request) ||
      Object.keys(request).some(k => !['type', 'campaignNo', 'boss', 'team', 'roster', 'orders', 'kitchen'].includes(k))) {
    return skip('invalid-request')
  }
  const {type, campaignNo, boss, team, roster = 'model', orders = []} = request
  if (!['preview', 'confirm'].includes(type) || !Array.isArray(orders)) return skip('invalid-request')
  if (campaignNo !== state.campaignNo) return skip('campaign-mismatch')
  const last = state.wins.at(-1)
  if (!last || boss !== last.boss) return skip('stale-win')
  if (last.kind === 'finale') return skip('campaign-ended')
  if (state.entry) return skip('team-locked')
  const kitchen = last.kind === 'kitchen'
  const choice = request.kitchen
  if (kitchen) {
    if (!Object.hasOwn(request, 'kitchen')) return skip('kitchen')
    if (!validKitchen(choice) || orders.length) return skip('invalid-kitchen')
  } else if (Object.hasOwn(request, 'kitchen')) return skip('invalid-kitchen')
  if (!state.health) return skip('health-required')
  const plan = returnPlan(state, team, roster, kitchen && choice.kind === 'heal')
  if (!plan) return skip('unavailable-team')
  if (!ordersMatch(state, team)) return skip('order-team-mismatch')

  let next = structuredClone(state)
  const purchases = []
  if (kitchen) {
    if (choice.kind === 'II' && !kitchenCards(book.slots, last, team).includes(choice.cardId)) {
      return skip('ineligible-card')
    }
    next.wins.at(-1).kitchen = {team: [...team], choice: structuredClone(choice)}
  }
  const immediate = state.mode === 'choice' && !kitchen
  for (const order of orders) {
    if (!sameSlots(order?.team, team)) return skip('order-team-mismatch')
    const step = transact(next, order, 'confirm', immediate, boss)
    if (!step.result) return skip(step.reason)
    purchases.push(step.result)
    next = step.state
  }
  const needsChoice = immediate && rewardOptions(next, team).options.length > 0
  const result = {...plan, purchases, points: next.points, needsChoice}
  if (kitchen) result.kitchen = structuredClone(choice)
  if (type === 'preview') return {state: structuredClone(state), result, reason: 'preview'}
  if (needsChoice) return skip('choice-required')
  next.entry = {boss, roster, team: [...team]}
  next.transfer = plan.rows.map(({id, before, give, receive}) => ({id, before, give, receive}))
  if (plan.healed) {
    next.health = structuredClone(plan.healed)
  } else {
    for (const {id, hp} of plan.rows) next.health[id].hp = hp
  }
  return {state: next, result, reason: 'team-confirmed'}
}
