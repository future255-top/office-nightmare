import {cards} from '../b2-cards.mjs'
import {auditor, intent} from '../b4/auditor.mjs'
import {responses, requireEvidence as check} from './challenge-evidence.mjs'

export const auditorChallenges = Object.freeze([
  {id: 'auditor-change', name: 'Zmena postupu', rule: 'lead',
    goal: 'Keď si Auditor po správe pamätá dve schopnosti, použi pri kontrole aspoň dve rôzne schopnosti bez opakovania. Ochráň cieľ pred vyradením a vyhraj.'},
  {id: 'auditor-proof', name: 'Úplný spis', rule: 'reserve',
    goal: 'Pri Nedostatku dôkazov použi tri rôzne schopnosti, úplne ochráň všetkých troch hrdinov a vyhraj.'},
  {id: 'auditor-clean', name: 'Bez výhrad', rule: 'sign',
    goal: 'V každom kole cyklu použi aspoň jednu schopnosť. Záverečná správa musí byť bez pochybení, jej cieľ musí prežiť a tím vyhrať.'}
].map(Object.freeze))

const cardOwner = new Map(cards.map(card => [card.key, card.heroId]))
// B6.1i · v21 keys identify the hero's ultimate, independent of party order.
// The six simulator-only heroes use their stable B1 IDs in the same namespace.
const liveUltimates = new Map([['aegis', '!0'], ['chronos', '!1'], ['ember', '!2'], ['elixir', '!3']])
export const ultimateKey = id => liveUltimates.get(id) ?? '!' + id

export function checkAuditCasts(actions, {team, round, usedBy}, finalLoss) {
  if (!Array.isArray(actions)) throw new RangeError('Missing Auditor actions')
  if (!round.played || typeof round.played !== 'object' || Array.isArray(round.played) ||
      Object.keys(round.played).some(id => !team.some(h => h.id === id))) {
    throw new RangeError('Invalid Auditor cast counts')
  }
  const played = team.map(() => 0)
  let ultimateSeen = false
  for (const action of actions) {
    const owner = action?.owner
    const hero = Number.isInteger(owner) && team[owner]
    // On the last impact the turn and its casts survive even if their owner fell.
    const lost = finalLoss?.[owner]
    if (!hero || !(hero.hp > 0 || (hero.hp === 0 && Number.isSafeInteger(lost) && lost > 0 && lost <= hero.max))) {
      throw new RangeError('Invalid Auditor owner')
    }
    if (cardOwner.get(action.key) === hero.id) {
      played[owner]++
    } else if (!ultimateSeen && hero.id === usedBy && action.key === ultimateKey(hero.id)) {
      ultimateSeen = true
    } else {
      throw new RangeError('Invalid Auditor ability')
    }
  }
  if (team.some((h, i) => played[i] !== (round.played[h.id] ?? 0))) {
    throw new RangeError('Inconsistent Auditor history')
  }
  return ultimateSeen
}

// A tie between non-casters goes to the earlier party slot. When everyone
// contributed there is no reserve, so the original even split remains.
export function auditFocus(rule, team, actions) {
  if (rule === 'lead') return team[actions[0].owner]
  if (rule === 'sign') return team[actions.at(-1).owner]
  const casters = new Set(actions.map(a => a.owner))
  return team.reduce((best, h, i) => h.hp > 0 && !casters.has(i) &&
    (!best || h.hp < best.hp) ? h : best, null)
}

function same(actual, expected) {
  check(Array.isArray(actual) && actual.length === expected.length &&
    expected.every((value, i) => actual[i] === value))
}

export function evaluateAuditor(steps) {
  const [inspection, proof, report] = auditor.cycle
  const completed = [false, false, false]
  let recent = [], findings = 0, participated = true, usedBy = null, turn = 0
  for (const {move, living, before, strike, result} of responses(steps, auditor)) {
    const {heroes, audit} = steps[turn++]
    const {after, loss, blocked, fullBlocks, outcome} = result
    const active = outcome === 'active'
    check(audit && typeof audit.weak === 'boolean')
    const {actions, played, sh, openingLife, weak, weakPower, redirect} = audit
    const ultimate = checkAuditCasts(actions, {...heroes, round: {played}}, loss)
    check(ultimate ? usedBy === null && heroes.usedBy != null : heroes.usedBy === usedBy)
    usedBy = heroes.usedBy

    // Rebuild only the forecast from the previous history. Neither the hit
    // nor a counter is resolved again. A report clears findings, never keys.
    const life = after.life.map((hp, i) => hp + loss[i])
    check(life.every((hp, i) => hp <= heroes.team[i].max))
    const plan = intent({turn, before, boss: before, life, sh, openingLife, weak, recent, findings},
      {actions, redirect, weakPower})
    for (const field of ['spread', 'bonus', 'force', 'needed', 'distinct', 'repeats', 'lastRepeated',
      'added', 'findings']) check(strike[field] === plan[field])
    for (const field of ['target', 'forces', 'recent', 'stripped']) same(strike[field], plan[field])
    same(result.stripped, plan.stripped)
    same(blocked, sh.map((n, i) => Math.min(n - plan.stripped[i], plan.forces[i])))
    check(result.interrupted === (active && move === proof ? plan.needed === 0 : null))

    if (!actions.length) participated = false
    const survived = after.life[plan.target[0]] > 0
    if (move === inspection && turn > 1 && recent.length === auditor.window &&
        plan.distinct >= 2 && !plan.repeats && survived) completed[0] = true
    if (move === proof && !plan.needed && living.length === 3 && fullBlocks === 3) completed[1] = true
    if (move === report) {
      if (participated && plan.findings === 0 && survived) completed[2] = true
      participated = true
    }
    findings = move === report ? 0 : plan.findings
    recent = plan.recent
    check(after.findings === (active ? findings : 0))
    same(after.recent, active ? recent : [])
  }
  return auditorChallenges.filter((_, i) => completed[i]).map(g => g.id)
}
