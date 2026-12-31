// B5.1b · Pure purchase rules. The persisted state contains orders, never
// a second editable copy of the deck. rewards.mjs validates the win history.
import {cards, byId} from '../b2-cards.mjs'
import {trios} from '../b3-parties.mjs'

const opening = Object.freeze(cards.filter(c => c.kind === 'base')
  .map(c => Object.freeze({id: c.id, tier: 'I'})))
const attacks = new Set(['attack', 'detonate', 'echo', 'bash', 'burn', 'counter', 'coverFire',
  'serum', 'curse', 'conditionalPierce', 'chain', 'pierce', 'double'])
const shields = new Set(['shield', 'shieldAll', 'shieldHeal', 'redirect', 'overflow', 'coverFire'])
const prices = {I: 2, II: 1, III: 2} // I is the incoming additional card.

export const validTeam = team => Array.isArray(team) && team.length === 3 &&
  trios.some(ids => ids.every(id => team.includes(id)))
export const validUnlock = rule => ['open', 'dashboard', 'after-dashboard'].includes(rule)

function availableIII(rule, wins) {
  if (rule === 'open') return true
  const required = rule === 'dashboard' ? [1, 2, 3] : [1, 2, 3, 4]
  return required.every(boss => wins.some(w => w.boss === boss))
}

const owner = slot => byId.get(slot.id).heroId
const canAttack = slot => attacks.has(byId.get(slot.id).effect)
function canShield({id, tier}) {
  // B2 includes conditional shields. Weakening an attack or using an
  // existing shield does not create one. Passive abilities and ultimates
  // do not count as shield cards.
  return shields.has(byId.get(id).effect) || id === 'aurora-slnecny-kotuc' ||
    (tier === 'III' && ['elixir-hodnoty', 'aurora-novy-den', 'nexus-dvojity-uzol'].includes(id))
}

export function teamDeck(slots, team) {
  if (!validTeam(team)) throw new TypeError('Invalid team')
  return team.flatMap(id => slots.filter(slot => owner(slot) === id).map(slot => ({...slot})))
}

function validOrder(order) {
  if (!order || typeof order !== 'object' || Array.isArray(order)) return false
  const fields = ['campaignNo', 'team', 'cardId', 'tier']
  if (order.tier === 'I') fields.push('replace')
  return Object.keys(order).length === fields.length && fields.every(k => Object.hasOwn(order, k)) &&
    validTeam(order.team) && byId.has(order.cardId) && ['I', 'II', 'III'].includes(order.tier)
}

// Specify the desired tier explicitly. Replaying a purchase of II can
// never buy III. A failed order changes neither the cards nor the balance.
export function resolvePurchase(book, order) {
  if (!validOrder(order)) return {reason: 'invalid-order'}
  if (order.campaignNo !== book.campaignNo) return {reason: 'campaign-mismatch'}
  const {team, cardId, tier, replace} = order
  const {slots, wins, unlock, points} = book
  const card = byId.get(cardId)
  if (!team.includes(card.heroId)) return {reason: 'outside-team'}
  if (wins.some(w => w.kind === 'finale')) return {reason: 'campaign-ended'}

  const swap = tier === 'I'
  const from = slots.find(s => s.id === (swap ? replace : cardId))
  if (swap) {
    if (!card.replacement.allowed || !from || owner(from) !== card.heroId ||
        byId.get(from.id).kind !== 'base') return {reason: 'invalid-swap'}
    if (slots.some(s => s.id === cardId)) return {reason: 'already-equipped'}
  } else {
    if (!from) return {reason: 'not-equipped'}
    if (from.tier === 'III') return {reason: 'max-tier'}
    if (from.tier !== (tier === 'II' ? 'I' : 'II')) return {reason: 'invalid-tier'}
    if (tier === 'III' && !availableIII(unlock, wins)) return {reason: 'tier-locked'}
  }

  const cost = prices[tier]
  if (points < cost) return {reason: 'insufficient-points'}
  const to = {id: cardId, tier}
  const updated = slots.map(s => s === from ? to : s)
  if (swap && !updated.some(s => owner(s) === card.heroId && canAttack(s))) {
    return {reason: 'last-attack'}
  }
  const lastShield = swap && canShield(from) &&
    !updated.some(s => team.includes(owner(s)) && canShield(s))
  const result = {cost, from: {...from}, to: {...to}, warning: lastShield ? 'last-shield' : null}
  return {result, slots: updated, points: points - cost}
}

// Replay at the original victory count so later earnings and unlocks
// cannot retroactively pay for an earlier order.
export function replayPurchases({campaignNo, wins, shop}, earned) {
  // Every purchase costs at least one point.
  if (!shop || !validUnlock(shop.unlock) || !Array.isArray(shop.orders) ||
      shop.orders.length > earned || Object.keys(shop).length !== 2) return null
  const book = {campaignNo, unlock: shop.unlock, slots: opening, points: 0, wins: []}
  function advance(count) {
    while (book.wins.length < count) {
      const win = wins[book.wins.length]
      book.wins.push(win)
      book.points += win.points
    }
  }
  for (const entry of shop.orders) {
    if (!entry || !Number.isInteger(entry.after) || entry.after < book.wins.length ||
        entry.after > wins.length || Object.keys(entry).length !== 2) return null
    advance(entry.after)
    const step = resolvePurchase(book, entry.order)
    if (!step.result) return null
    book.slots = step.slots
    book.points = step.points
  }
  advance(wins.length)
  return book
}
