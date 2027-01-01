import {slots, points, checkParty, highest, resolveTurn} from './turn.mjs'

// B4.1c · Experimental profile for the simulator, not a campaign ruleset.
export const inbox = Object.freeze({
  name: 'Inbox Overlord',
  status: 'provisional',
  maxHp: 144,
  phaseAt: 72,
  openingLimit: 5,
  handLimit: 7,
  cycle: Object.freeze([
    {id: 'flood', name: 'Duplicitné správy', power: [15, 17], spam: [1, 2]},
    {id: 'reply', name: 'Odpovedať všetkým', power: [7, 8], perSpam: 3},
    {id: 'urgent', name: 'Hlásenie o incidente', power: [20, 22], relief: 5}
  ].map(move => {
    Object.freeze(move.power)
    if (move.spam) Object.freeze(move.spam)
    return Object.freeze(move)
  }))
})

// Take the deal before casts or extra draws. Spam occupies additional slots
// for one turn only. It has no owner and never enters a deck or discard pile.
function opening(state, effects, move, living, phase) {
  const {openingHand, openingLife = state.life, spam = 0} = state
  const {discard = []} = effects
  const reply = move.id === 'reply'
  const waves = inbox.cycle[0].spam
  const validSpam = reply ? waves.includes(spam) && spam <= waves[phase - 1] : spam === 0
  if (!validSpam) {
    throw new RangeError('Expected the spam count sent by the preceding flood')
  }
  if (!Array.isArray(openingHand) || openingHand.length > inbox.openingLimit) {
    throw new RangeError('Expected the opening deal of at most five ordinary cards')
  }
  const ids = new Set()
  const counts = [0, 0, 0]
  for (const card of openingHand) {
    if (!card || typeof card.id !== 'string' || !card.id.trim() || ids.has(card.id) ||
        !living.includes(card.owner) || counts[card.owner] >= 3) {
      throw new RangeError('Invalid card identity, owner or count in opening deal')
    }
    ids.add(card.id)
    counts[card.owner]++
  }

  // Priority follows the original deal. Removing a card or healing cannot
  // pass an urgent request to another hero.
  let mark = null
  if (move.id === 'urgent') {
    const most = Math.max(...counts)
    mark = highest(living.filter(i => counts[i] === most), openingLife)
  }
  const eligible = openingHand.filter(card => reply || card.owner === mark).map(card => card.id)
  const budget = reply ? spam : mark === null ? 0 : 1
  const maxDiscard = Math.min(budget, eligible.length, Math.max(0, openingHand.length - 1))
  const chosen = new Set(Array.isArray(discard) ? discard : [])
  if (!Array.isArray(discard) || discard.length > maxDiscard ||
      chosen.size !== discard.length || [...chosen].some(id => !eligible.includes(id))) {
    throw new RangeError('Invalid opening discard')
  }
  const kept = [...ids].filter(id => !chosen.has(id))
  const discarded = [...ids].filter(id => chosen.has(id))
  const remainingSpam = reply ? spam - discarded.length : 0
  const cardLimit = inbox.handLimit - remainingSpam
  return {mark, eligible, maxDiscard, kept, discarded, remainingSpam, cardLimit, drawSlots: cardLimit - kept.length}
}

export function intent(state, effects = {}) {
  return contractIntent(state, effects, inbox.maxHp)
}

export function contractIntent(state, effects, maximum) {
  if (!points(maximum) || !maximum) throw new RangeError('Invalid Inbox maximum')
  const {turn, boss, before, life, openingLife = life, weak = false} = state
  const {redirect = null, weakPower = 3} = effects
  if (!Number.isSafeInteger(turn) || turn < 1 || !points(boss) || boss > maximum) {
    throw new RangeError('Invalid Inbox Overlord turn or HP')
  }
  checkParty(life)
  checkParty(openingLife)
  const living = slots.filter(i => life[i] > 0)
  if (!boss || !living.length) return null
  if (!points(before) || before < boss || before > maximum) throw new RangeError('Invalid opening boss HP')
  if (weak && weakPower !== 3 && weakPower !== 4) throw new RangeError('Invalid weakening')

  const phase = before <= inbox.phaseAt ? 2 : 1
  const move = inbox.cycle[(turn - 1) % inbox.cycle.length]
  const hand = opening(state, effects, move, living, phase)
  const spread = move.id === 'reply'
  const marked = hand.mark ?? highest(living, openingLife)
  const target = spread ? living : [living.includes(redirect) ? redirect : marked]
  let power = move.power[phase - 1]
  if (spread) power += hand.remainingSpam * move.perSpam
  if (move.id === 'urgent' && hand.discarded.length) power -= move.relief
  const force = Math.max(0, power - (weak ? weakPower : 0))
  const forces = slots.map(i => target.includes(i) ? force : 0)
  const outgoingSpam = move.spam?.[phase - 1] ?? 0
  return {name: move.name, phase, target, force, forces, fortify: false, spread, hand, outgoingSpam}
}

export function resolve(state, effects = {}) {
  return resolveInbox(state, effects, intent(state, effects))
}

export function resolveInbox(state, effects, plan) {
  const result = resolveTurn(state, effects, plan)
  // The actual wave survives a phase change. Neither a lethal tick nor a
  // terminal exchange can leave mail for a later fight.
  result.after.spam = result.outcome === 'active' ? result.strike.outgoingSpam : 0
  return result
}
