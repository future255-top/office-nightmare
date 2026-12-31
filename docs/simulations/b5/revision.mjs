// B5.3b · Reopen only the last stop. Work on the original entry, even
// after several losses, so cancelling a purchase never exposes an older one.
import {prepareTeam, rewardOptions, kitchenOptions} from './rewards.mjs'
import {replayPurchases} from './purchases.mjs'
import {returnPlan} from './returns.mjs'

const ordersOf = economy => economy.claims ?? economy.shop?.orders ?? []

// Both inputs are validated by retry.mjs. The original entry stores the
// three HP targets before payment. Reserves have not paid anything.
export function planRevision(original, current, team, request) {
  const base = structuredClone(original)
  const {campaignNo, entry: {boss, roster}} = base
  for (const {id, before} of base.transfer) base.health[id].hp = before
  delete base.entry
  delete base.transfer

  const last = base.wins.at(-1)
  const kitchen = last.kitchen?.choice
  const stop = {type: 'confirm', campaignNo, boss, roster, team}
  if (kitchen) {
    // A previous rest has already healed the entire roster. Never convert
    // it into a free upgrade or turn a card into a post-loss heal.
    if (Object.hasOwn(request, 'order')) return {reason: 'invalid-kitchen'}
    stop.kitchen = Object.hasOwn(request, 'kitchen') ? request.kitchen : current.wins.at(-1).kitchen.choice
    if (stop.kitchen?.kind !== kitchen.kind) return {reason: 'kitchen-locked'}
    delete last.kitchen
  } else {
    if (Object.hasOwn(request, 'kitchen')) return {reason: 'invalid-kitchen'}
    const fixed = ordersOf(base)
    if (fixed.at(-1)?.after === base.wins.length) fixed.pop()
    // Earlier purchases at this stop remain binding. Their owners must
    // still be in the trio. Never rewrite a previous victory or its orders.
    for (const item of fixed) {
      if (item.after === base.wins.length) item.order.team = [...team]
    }
    const earned = base.wins.reduce((sum, win) => sum + win.points, 0)
    const book = replayPurchases(base, earned)
    if (!book) return {reason: 'fixed-order-team'}
    base.points = book.points
    // Omission keeps the current decision. Explicit null saves points,
    // subject to the same mandatory choice rule as the initial purchase.
    const active = ordersOf(current)[fixed.length]
    const keep = active ? {...active.order, team: [...team]} : null
    const order = Object.hasOwn(request, 'order') ? request.order : keep
    stop.orders = order === null ? [] : [order]
  }

  if (request.type === 'options') {
    const plan = returnPlan(base, team, roster, kitchen?.kind === 'heal')
    if (!plan) return {reason: 'unavailable-team'}
    const choices = kitchen
      ? {options: kitchenOptions(base, team).filter(c => c.kind === kitchen.kind)}
      : rewardOptions(base, team)
    return {reason: 'options', result: {...plan, points: base.points, ...choices}}
  }
  // Even a preview validates the full decision on a private copy.
  return prepareTeam(base, stop)
}
