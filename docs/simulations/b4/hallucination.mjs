import {slots, points, checkParty, highest, resolveTurn} from './turn.mjs'

// B4.1i · Offline proposal. The mirror puzzle is separate from the playable hand.
export const hallucination = Object.freeze({
  name: 'Hallucination Engine',
  status: 'provisional',
  maxHp: 176,
  phaseAt: 88,
  upgrade: 'Dvojitá projekcia',
  cycle: Object.freeze([
    {name: 'Falošný odraz', power: 16, late: 19, perMiss: 5},
    {name: 'Naučený vzorec', power: 8, late: 10},
    {name: 'Cena ilúzie', power: 18, late: 21, extra: 1}
  ].map(Object.freeze))
})

const [mirror, learning, tokens] = hallucination.cycle
const reset = () => ({check: null, learned: [], paid: false})
const phaseOf = s => s.before <= hallucination.phaseAt ? 2 : 1
const validKey = key => typeof key === 'string' && key.length > 0 && key.trim() === key

export function start(life) {
  checkParty(life)
  return {turn: 1, life: [...life], boss: hallucination.maxHp, before: hallucination.maxHp,
    ward: 0, ...reset()}
}

function current(s) {
  const {turn, before, boss, life, openingLife = life, sh, ward = 0, learned, paid, check} = s
  checkParty(life)
  checkParty(openingLife)
  if (sh !== undefined) checkParty(sh)
  if (!Number.isSafeInteger(turn) || turn < 1 || !points(boss) || !points(before) ||
      before < boss || before > hallucination.maxHp || !points(ward)) throw new RangeError('Invalid turn or HP')
  if (!boss || !life.some(Boolean)) return null
  const move = hallucination.cycle[(turn - 1) % hallucination.cycle.length]
  if (!Array.isArray(learned) || ![...learned].every(validKey) || new Set(learned).size !== learned.length ||
      (learned.length && (move === tokens || (move === mirror && !check))) ||
      typeof paid !== 'boolean' || (paid && move !== tokens)) throw new RangeError('Invalid memory or fee')
  if (check !== null && (move !== mirror || !check || !points(check.copies) || check.copies > phaseOf(s) ||
      !points(check.missed) || check.missed > check.copies)) throw new RangeError('Invalid mirror result')
  return move
}

// Keep the initial deal and the caller's layout number fixed until confirmation.
// The clock is a snapshot, not a timer. The reflection on a copy is one second late.
export function offer(s) {
  if (current(s) !== mirror || s.check) throw new RangeError('No pending mirror puzzle')
  const {openingHand, layout, second = (s.turn - 1) % 60} = s
  if (!Array.isArray(openingHand) || openingHand.length > 5 || !points(layout) ||
      !points(second) || second >= 60) throw new RangeError('Invalid deal, layout or clock')
  const cards = [], keys = new Set(), counts = [0, 0, 0]
  for (const card of openingHand) {
    if (!card || !validKey(card.key) || keys.has(card.key) || !slots.includes(card.owner) ||
        !s.life[card.owner] || counts[card.owner] >= 3) throw new RangeError('Invalid opening card')
    counts[card.owner]++
    keys.add(card.key)
    cards.push({face: card.key, owner: card.owner, clock: second, reflection: second})
  }
  // Select distinct originals and insert copies without disturbing their order.
  const pool = [...cards]
  const copies = Math.min(phaseOf(s), pool.length)
  let pattern = layout
  function take(n) {
    const index = pattern % n
    pattern = Math.floor(pattern / n)
    return index
  }
  for (let i = 0; i < copies; i++) {
    const [original] = pool.splice(take(pool.length), 1)
    cards.splice(take(cards.length + 1), 0, {...original, reflection: (second + 59) % 60})
  }
  return {cards, copies}
}

function copy(s) {
  const after = {...s, life: [...s.life], learned: [...s.learned], check: s.check && {...s.check}}
  if (s.openingLife) after.openingLife = [...s.openingLife]
  if (s.sh) after.sh = [...s.sh]
  return after
}

// Positions are in the displayed puzzle, never deck indices. Wrong guesses use
// a choice but cannot discard a real card. Passing [] deliberately skips it.
export function identify(s, marked) {
  const {cards, copies} = offer(s)
  if (!Array.isArray(marked) || marked.length > copies || new Set(marked).size !== marked.length ||
      ![...marked].every(i => points(i) && i < cards.length)) throw new RangeError('Invalid mirror positions')
  const found = marked.filter(i => cards[i].clock !== cards[i].reflection).length
  const after = copy(s)
  after.check = {copies, missed: copies - found}
  const hand = s.openingHand.map(card => ({...card}))
  delete after.openingHand
  delete after.layout
  delete after.second
  return {after, hand}
}

// One quote per real action. The caller only accepts "after" once the price
// has been paid. Amount is the total direct damage of that cast before ward.
export function play(s, {owner, key, cost, amount = 0, ultimate = false, bypass = false}) {
  const move = current(s)
  if (!move || (move === mirror && !s.check)) throw new RangeError('Not ready for an action')
  if (!slots.includes(owner) || !s.life[owner] || !validKey(key) || !points(cost) || !points(amount) ||
      typeof ultimate !== 'boolean' || typeof bypass !== 'boolean') throw new RangeError('Invalid action')
  const after = copy(s)
  const extra = move === tokens && !ultimate && !s.paid ? tokens.extra : 0
  if (!points(cost + extra)) throw new RangeError('Invalid price')
  if (extra) after.paid = true
  const known = !ultimate && s.learned.includes(key)
  if (move === mirror && amount && !ultimate && !known) after.learned.push(key)
  const resisted = move === learning && known ? Math.floor(amount / 2) : 0
  const blocked = bypass ? 0 : Math.min(s.ward ?? 0, amount - resisted)
  const lost = Math.min(s.boss, amount - resisted - blocked)
  after.ward = (s.ward ?? 0) - blocked
  after.boss -= lost
  if (!after.boss) Object.assign(after, reset())
  return {after, price: cost + extra, extra, resisted, blocked, lost, excess: amount - resisted - blocked - lost}
}

export function intent(s, effects = {}) {
  const move = current(s)
  if (!move) return null
  const {life, openingLife = life, weak = false} = s
  const {redirect = null, weakPower = 3} = effects
  if (weak && ![2, 3, 4, 5, 6].includes(weakPower)) throw new RangeError('Invalid weakening')
  const phase = phaseOf(s)
  const living = slots.filter(i => life[i] > 0)
  const spread = move === learning
  const target = spread ? living : [living.includes(redirect) ? redirect : highest(living, openingLife)]
  const pending = move === mirror && !s.check
  const missed = pending ? offer(s).copies : s.check?.missed ?? 0
  const bonus = move === mirror ? missed * mirror.perMiss : 0
  const force = (phase === 1 ? move.power : move.late) + bonus - (weak ? weakPower : 0)
  const forces = slots.map(i => target.includes(i) ? force : 0)
  return {name: move.name, phase, target, force, forces, fortify: false, spread, pending, missed, bonus,
    resistant: spread ? [...s.learned] : [], extra: move === tokens && !s.paid ? tokens.extra : 0}
}

export function resolve(s, effects = {}) {
  const plan = intent(s, effects)
  if (plan?.pending) throw new RangeError('Confirm the mirror choice before resolving')
  const result = resolveTurn(s, effects, plan)
  Object.assign(result.after, reset())
  result.upgrade = null
  if (result.outcome !== 'active') return result
  if (plan.phase === 1 && phaseOf(result.after) === 2) result.upgrade = hallucination.upgrade
  if (s.check) {
    result.after.learned = [...s.learned]
    if (s.check.copies) result.interrupted = s.check.missed === 0
  }
  return result
}
