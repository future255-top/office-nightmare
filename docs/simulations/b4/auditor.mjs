import {slots, points, checkParty, highest, resolveTurn} from './turn.mjs'

// B4.1h · Offline proposal. The report closes the current file, but the
// two most recent ability keys still matter for the next inspection.
export const auditor = Object.freeze({
  name: 'Grand Auditor',
  status: 'provisional',
  maxHp: 168,
  phaseAt: 84,
  window: 2,
  limit: 3,
  cycle: Object.freeze([
    {name: 'Záznam o pochybení', power: 16, late: 19, repeatBonus: 4},
    {name: 'Nedostatok dôkazov', power: 8, late: 10, strip: 5, required: 3},
    {name: 'Záverečná správa', power: 18, late: 21, perFinding: 4}
  ].map(Object.freeze))
})

const [inspection, finding, report] = auditor.cycle
const moveFor = turn => auditor.cycle[(turn - 1) % auditor.cycle.length]
const validKey = key => typeof key === 'string' && key.length > 0 && key.trim() === key

export function start(life) {
  checkParty(life)
  return {turn: 1, life: [...life], boss: auditor.maxHp, before: auditor.maxHp,
    ward: 0, recent: [], findings: 0}
}

// Replay this turn's confirmed actions from the opening snapshot. A preview
// appends a prospective key to a copy of the list, never to the saved history.
function audit(s, actions, living, move) {
  const {recent, findings} = s
  if (!Array.isArray(recent) || recent.length > auditor.window || ![...recent].every(validKey) ||
      (s.turn === 1 && recent.length) || !points(findings) || findings > auditor.limit ||
      (findings && (move === inspection || recent.length < auditor.window))) {
    throw new RangeError('Invalid opening audit history')
  }
  if (!Array.isArray(actions)) throw new RangeError('Expected actions in casting order')

  const history = [...recent]
  const used = new Set()
  let repeats = 0, lastRepeated = false
  for (const action of actions) {
    if (!action || !living.includes(action.owner) || !validKey(action.key)) {
      throw new RangeError('Expected a living caster and an active ability key')
    }
    const {key} = action
    // Two matching entries still constitute a single repeat for this cast.
    lastRepeated = history.includes(key)
    if (lastRepeated) repeats++
    used.add(key)
    history.push(key)
    if (history.length > auditor.window) history.shift()
  }
  const added = Math.min(auditor.limit - findings, repeats)
  return {recent: history, repeats, lastRepeated, added, findings: findings + added, distinct: used.size}
}

export function intent(s, effects = {}, maximum = auditor.maxHp) {
  const {turn, life, openingLife = life, boss, before, sh = [0, 0, 0], weak = false} = s
  const {redirect = null, weakPower = 3, actions = []} = effects
  checkParty(life)
  checkParty(openingLife)
  checkParty(sh)
  if (!Number.isSafeInteger(turn) || turn < 1 || !points(boss) || !points(before) ||
      before < boss || before > maximum) throw new RangeError('Invalid Auditor turn or HP')
  const living = slots.filter(i => life[i] > 0)
  if (!boss || !living.length) return null
  if (weak && ![2, 3, 4, 5, 6].includes(weakPower)) throw new RangeError('Invalid weakening')

  const move = moveFor(turn)
  const log = audit(s, actions, living, move)
  const phase = before <= auditor.phaseAt ? 2 : 1
  const spread = move === finding
  const target = spread ? living : [living.includes(redirect) ? redirect : highest(living, openingLife)]
  let bonus = 0
  if (move === inspection && log.repeats) bonus = move.repeatBonus
  if (move === report) bonus = log.findings * move.perFinding
  const force = (phase === 1 ? move.power : move.late) + bonus - (weak ? weakPower : 0)
  const forces = slots.map(i => target.includes(i) ? force : 0)
  const needed = spread ? Math.max(0, move.required - log.distinct) : null
  const stripped = slots.map(i => !s.crossCheck && needed && life[i] ? Math.min(sh[i], move.strip) : 0)
  return {name: move.name, phase, target, force, forces, fortify: false, spread,
    bonus, needed, stripped, ...log}
}

export function resolve(s, effects = {}, maximum, price = p => p) {
  const plan = price(intent(s, effects, maximum))
  // Removed protection is not a block and cannot power a counter. A lethal
  // fire tick cancels the entire move, including shield removal.
  const effective = plan && s.sh ? s.sh.map((n, i) => n - plan.stripped[i]) : s.sh
  const result = resolveTurn({...s, sh: effective}, effects, plan)
  const {after, strike} = result
  result.stripped = strike ? [...strike.stripped] : [0, 0, 0]
  after.recent = []
  after.findings = 0
  if (result.outcome !== 'active') return result

  after.recent = [...strike.recent]
  if (moveFor(s.turn) !== report) after.findings = strike.findings
  if (strike.spread) result.interrupted = strike.needed === 0
  return result
}
