// B5.2b · Evaluate a party against recovered HP. B3 enumerates membership,
// but the caller's slot order determines both combat and K2.9 rounding.
import {FIRST_RESCUES, unlockedFor} from '../b1-routes.mjs'
import {partyOptions} from '../b3-parties.mjs'
import {parties} from '../k15-rules.mjs'
import {ids as liveIds} from '../k27-rewards.mjs'
import {lock, limit} from '../k29-injury.mjs'
import {validTeam} from './purchases.mjs'
import {validHealth} from './recovery.mjs'

export const sameSlots = (a, b) => validTeam(a) && a.every((id, i) => id === b[i])

// v21 replaces a single fighter in place. Use the same slot check before
// payment, on restore and when building the actual Keeper board.
export const liveParty = team => parties.findIndex(ids => ids.every((id, i) => liveIds[id] === team[i]))

// A purchase made at this stop cannot be moved to a different lineup.
export function ordersMatch(state, team) {
  const orders = state.claims ?? state.shop?.orders ?? []
  return orders.every(o => o.after !== state.wins.length || sameSlots(o.order.team, team))
}

export function returnPlan(state, team, roster, heal = false) {
  const last = state.wins.at(-1)
  if (!last || last.kind === 'finale' || (heal && last.kind !== 'kitchen') ||
      !state.health || !validTeam(team) ||
      !['model', 'v21'].includes(roster) ||
      (roster === 'v21' && (last.boss !== 1 || liveParty(team) < 0))) return null

  // The health map is the unlocked set. Its key order is not a rescue route.
  const has = id => Object.hasOwn(state.health, id)
  const rescued = FIRST_RESCUES.filter(has)
  const route = [...rescued, ...FIRST_RESCUES.filter(id => !has(id))]
  // Rest clears the compulsory bench before the new trio is selected.
  const options = partyOptions(route, rescued.length, {mode: roster, health: heal ? undefined : state.health})
  if (!options.some(({members}) => members.every(id => team.includes(id)))) return null

  const heroes = unlockedFor(route, rescued.length).filter(h => roster === 'model' || h.status === 'live')
  const ids = heroes.map(h => h.id)
  const pool = heroes.map(({id, maxHp: max}) => {
    const {wound, hp} = state.health[id]
    return {max, wound, hp}
  })
  const down = ids.flatMap((id, i) => state.health[id].down ? [i] : [])
  if (down.some(i => pool[i].hp !== Math.ceil(pool[i].max / 2))) return null
  const slots = team.map(id => ids.indexOf(id))
  // "II" selects K2.9's non-healing branch. B5 accounts for cards separately.
  const paid = lock({boss: last.boss, pool, down}, slots, heal ? 'heal' : 'II', 4)
  const plan = {
    emergency: paid.emergency.map(i => ids[i]),
    rest: paid.rest.map(i => ids[i]),
    rows: slots.map(i => ({
      id: ids[i], before: pool[i].hp, give: paid.give[i], receive: paid.receive[i],
      hp: paid.pool[i].hp, cap: limit(paid.pool[i])
    }))
  }
  if (heal) {
    plan.healed = Object.fromEntries(ids.map((id, i) =>
      [id, {hp: paid.pool[i].hp, wound: false, down: false}]))
  }
  return plan
}

// Reconstruct the payment from the three targets on JSON restore. Do not
// deduct from the paid values a second time, even on a failed attempt.
export function validEntry(state) {
  const {entry, transfer, health, wins} = state
  if (!entry || !health || Object.keys(entry).length !== 3 ||
      entry.boss !== wins.at(-1)?.boss || !validTeam(entry.team) ||
      !Array.isArray(transfer) || transfer.length !== 3) return false
  const initial = {...health}
  for (const [i, id] of entry.team.entries()) {
    if (!health[id] || transfer[i]?.id !== id || Object.keys(transfer[i]).length !== 4) return false
    initial[id] = {...health[id], hp: transfer[i].before}
  }
  if (!validHealth(initial, wins) || !ordersMatch(state, entry.team)) return false
  const heal = wins.at(-1)?.kitchen?.choice.kind === 'heal'
  const plan = returnPlan({...state, health: initial}, entry.team, entry.roster, heal)
  if (!plan) return false
  if (heal && Object.entries(health).some(([id, row]) =>
    row.wound || row.down || row.hp !== plan.healed[id].hp)) return false
  return plan.rows.every((row, i) => row.hp === health[row.id].hp &&
    row.give === transfer[i].give && row.receive === transfer[i].receive)
}
