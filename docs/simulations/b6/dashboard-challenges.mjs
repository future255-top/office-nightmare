import {dashboard} from '../b4/dashboard.mjs'
import {points} from '../b4/turn.mjs'
import {responses, requireEvidence as check} from './challenge-evidence.mjs'

export const dashboardChallenges = Object.freeze([
  {id: 'dashboard-filter', name: 'Falošný poplach', rule: 'highest',
    goal: 'Rozbi aktívny filter práve pri avíze Filtra ohrozených a vyhraj.'},
  {id: 'dashboard-risk', name: 'Nulové riziko', rule: 'split',
    goal: 'Pri funkčnom kryštáli DAX úplne pokry všetky tri zásahy Miery rizika a vyhraj.'},
  {id: 'dashboard-offline', name: 'Odpojený zdroj', rule: 'lowest',
    goal: 'Preruš Obnovu dát vyradením oboch kryštálov v prvej fáze a vyhraj.'}
].map(Object.freeze))

export function evaluateDashboard(steps) {
  let crystals = {filter: dashboard.crystalHp, dax: dashboard.crystalHp}
  const goals = new Set()
  for (const {move, phase, living, strike, result} of responses(steps, dashboard)) {
    // At impact, before B4 repairs a crystal or clears both on a lethal hit.
    const {playerTargets, target, spread, forces, force, refresh, repair} = strike
    check(Array.isArray(playerTargets) && playerTargets.includes('boss') &&
      new Set(playerTargets).size === playerTargets.length &&
      [...playerTargets].every(k => k === 'boss' || (['filter', 'dax'].includes(k) && crystals[k] > 0)))
    const active = k => playerTargets.includes(k)
    const power = move.power + (phase === 2 ? dashboard.phaseBonus : 0) +
      (move.source && active(move.source) ? move.bonus : 0)
    check(spread === (move.source === 'dax') && target.length === (spread ? living.length : 1) &&
      target.every(i => forces[i] === force) && [0, 3, 4].includes(power - force))
    check(refresh === (!move.source && phase === 1) && strike.gatewayOffline === (phase === 2))
    const continued = result.outcome === 'active'
    const cut = playerTargets.length === 1
    check(result.interrupted === (continued && refresh ? cut : null))
    if (repair !== null) check(refresh && !cut && ['filter', 'dax'].includes(repair))
    if (continued && repair) {
      check(result.restored?.target === repair && points(result.restored.amount) && result.restored.amount > 0 &&
        result.restored.amount <= dashboard.crystalHp)
    } else check(result.restored === null)
    if (continued) {
      for (const key of ['filter', 'dax']) {
        const hp = result.after.crystals?.[key]
        const restored = repair === key ? result.restored.amount : 0
        check(points(hp) && hp <= dashboard.crystalHp && hp >= restored && hp - restored <= crystals[key] &&
          (hp - restored > 0) === active(key) && (!restored || hp === dashboard.crystalHp))
      }
    }
    if (move.source === 'filter' && crystals.filter > 0 && !active('filter')) goals.add('dashboard-filter')
    if (spread && active('dax') && result.fullBlocks === 3) goals.add('dashboard-risk')
    if (result.interrupted === true) goals.add('dashboard-offline')
    crystals = result.after.crystals
  }
  return dashboardChallenges.map(g => g.id).filter(id => goals.has(id))
}
