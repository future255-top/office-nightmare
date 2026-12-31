// B5.1a · One campaign, one independent rule. The caller supplies battle
// outcomes and the combat slots, before the next rescue or team selection.
import {validTeam, validUnlock, replayPurchases, resolvePurchase, teamDeck} from './purchases.mjs'
import {kitchenAfter} from '../k29-injury.mjs'
import {byId, cardsForHero} from '../b2-cards.mjs'
import {eligiblePoints, pendingChoice, validPolicy} from './eligibility.mjs'
import {initialHealth, validHealth, recoverVictory} from './recovery.mjs'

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

// Validate JSON restores before accepting another result. Never fall back
// to an empty history when a campaign or its unspent total is inconsistent.
function readState(state) {
  const fields = ['campaignNo', 'mode', 'points', 'wins']
  const shopping = state != null && Object.hasOwn(state, 'shop')
  if (shopping) fields.push('shop')
  const tracking = state != null && Object.hasOwn(state, 'health')
  if (tracking) fields.push('health')
  if (state?.mode === 'choice' && Object.hasOwn(state, 'claims')) {
    if (!Array.isArray(state.claims)) return null
    fields.push('claims')
  }
  if (!hasFields(state, fields) || (shopping && state.mode !== 'points')) return null
  const {campaignNo, mode, wins} = state
  if (!validCampaign(campaignNo) || !validMode(mode) || !Array.isArray(wins) || wins.length > 10) return null
  const seen = new Set()
  let total = 0
  for (const win of wins) {
    if (!hasFields(win, winFields) || !validSource(win) ||
        win.campaignNo !== campaignNo || seen.has(win.boss)) return null
    const expected = firstWin(mode, win.boss)
    if (Object.keys(expected).some(key => win[key] !== expected[key])) return null
    seen.add(win.boss)
    total += expected.points
  }
  if (tracking && !validHealth(state.health, wins)) return null
  const book = shopping || mode === 'choice' ? replayPurchases(state, total) : {points: total}
  return book && book.points === state.points ? book : null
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
  // Validate both halves before issuing either HP or a reward. Only store
  // economic fields in wins, keeping old shop and claim replays unchanged.
  const recovery = next.health && recoverVictory(next.health, event, report)
  if ((next.health || report !== undefined) && !recovery) return skip('invalid-report')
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
  if (!readState(state) || state.mode !== 'points' || state.shop || !validUnlock(unlock) || !validPolicy(policy)) {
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
