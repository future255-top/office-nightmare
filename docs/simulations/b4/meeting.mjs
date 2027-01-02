import {slots, points, checkParty, highest, resolveTurn} from './turn.mjs'

// B4.1g · Provisional encounter. Only the two moves after the vote can swap.
export const meeting = Object.freeze({
  name: 'Meeting Puppeteer',
  status: 'provisional',
  maxHp: 152,
  phaseAt: 76,
  phaseBonus: 2,
  cycle: Object.freeze([
    {name: 'Tichý súhlas', power: 14, quorum: 2},
    {name: 'Povinná účasť', power: 11, relief: 5},
    {name: 'Zamietnutá námietka', power: 16, step: 3, cap: 6}
  ].map(Object.freeze))
})

const [vote, attendance, debate] = meeting.cycle
const agenda = swapped => swapped ? [debate, attendance] : [attendance, debate]
const reset = () => ({swapped: null, spoke: [], discussionBonus: 0})

export function start(life) {
  checkParty(life)
  return {turn: 1, life: [...life], boss: meeting.maxHp, before: meeting.maxHp, ward: 0, ...reset()}
}

function current(s, maximum = meeting.maxHp) {
  const {turn, before, boss, life, openingLife = life, sh, swapped, spoke, discussionBonus} = s
  checkParty(life)
  checkParty(openingLife)
  if (sh !== undefined) checkParty(sh)
  if (!Number.isSafeInteger(turn) || turn < 1 || !points(boss) || !points(before) ||
      before < boss || before > maximum) throw new RangeError('Invalid turn or boss HP')
  const living = slots.filter(i => life[i] > 0)
  if (!boss || !living.length) return null
  const index = (turn - 1) % meeting.cycle.length
  if (index === 0 ? swapped !== null : typeof swapped !== 'boolean') {
    throw new RangeError('Expected the agenda fixed by the last vote')
  }
  const past = Math.floor((turn - 1) / meeting.cycle.length) + Number(index === 2 && swapped)
  if (!points(discussionBonus) || discussionBonus % debate.step !== 0 ||
      discussionBonus > debate.cap || discussionBonus / debate.step > past) {
    throw new RangeError('Impossible discussion bonus')
  }
  if (!Array.isArray(spoke) || new Set(spoke).size !== spoke.length ||
      ![...spoke].every(i => living.includes(i))) throw new RangeError('Invalid speakers')
  const move = index === 0 ? vote : agenda(swapped)[index - 1]
  return {move, living, index}
}

// The caller supplies the owners of legal, affordable cards and ultimates
// before this choice. Recompute after each cast, draw or energy change.
export function allowed(s, candidates, maximum) {
  const active = current(s, maximum)
  if (!active) return []
  if (!Array.isArray(candidates) || ![...candidates].every(i => active.living.includes(i))) {
    throw new RangeError('Expected playable owners in the living party')
  }
  const ready = active.living.filter(i => candidates.includes(i))
  if (active.move !== attendance) return ready
  const waiting = ready.filter(i => !s.spoke.includes(i))
  return waiting.length ? waiting : ready
}

// Record one confirmed player action, never an individual hit or passive.
export function speak(s, owner, candidates, maximum) {
  if (!allowed(s, candidates, maximum).includes(owner)) throw new RangeError('Speaker is not eligible')
  const spoke = slots.filter(i => i === owner || s.spoke.includes(i))
  const next = {...s, life: [...s.life], spoke}
  if (s.openingLife) next.openingLife = [...s.openingLife]
  if (s.sh) next.sh = [...s.sh]
  return next
}

export function intent(s, effects = {}, maximum) {
  return forecast(s, effects, current(s, maximum))
}

function forecast(s, effects, active) {
  if (!active) return null
  const {move, living, index} = active
  const {before, openingLife = s.life, weak = false, spoke, discussionBonus} = s
  const {redirect = null, weakPower = 3} = effects
  if (weak && ![2, 3, 4, 5, 6].includes(weakPower)) throw new RangeError('Invalid weakening')
  const phase = before <= meeting.phaseAt ? 2 : 1
  const spread = move === attendance
  const target = spread ? living : [living.includes(redirect) ? redirect : highest(living, openingLife)]
  const bonus = move === debate ? discussionBonus : 0
  const force = move.power + (phase === 2 ? meeting.phaseBonus : 0) + bonus - (weak ? weakPower : 0)
  const forces = [0, 0, 0]
  for (const i of target) forces[i] = force - (spread && spoke.includes(i) ? attendance.relief : 0)

  // During the vote, preview what would happen if the player ended now.
  // Never fix a future target or power before the next HP snapshot.
  const needed = move === vote ? Math.max(0, Math.min(vote.quorum, living.length) - spoke.length) : null
  const swapped = move === vote ? needed > 0 : s.swapped
  const upcoming = move === vote ? agenda(swapped) : [...agenda(swapped).slice(index), vote]
  const missingShield = move === debate ? Math.max(0, force - (s.sh?.[target[0]] ?? 0)) : null
  return {name: move.name, phase, target, force, forces, fortify: false, spread,
    bonus, missingShield, needed, swapped, upcoming: upcoming.map(m => m.name)}
}

export function resolve(s, effects = {}, maximum, price = plan => plan) {
  const active = current(s, maximum)
  const result = resolveTurn(s, effects, price(forecast(s, effects, active)))
  const {strike, after} = result
  Object.assign(after, reset())
  if (result.outcome !== 'active') return result
  const {move, index} = active
  if (index < meeting.cycle.length - 1) after.swapped = strike.swapped
  after.discussionBonus = s.discussionBonus
  if (move === vote) result.interrupted = !strike.swapped
  if (move === debate) {
    result.interrupted = result.fullBlocks === 1
    after.discussionBonus = result.interrupted ? 0 : Math.min(debate.cap, s.discussionBonus + debate.step)
  }
  return result
}
