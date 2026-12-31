// Expose only the consequences of the chosen action. No future cards,
// campaign state, live references or cached state for a later confirmation.
import {canUseUltimate,cardCost} from './b3-abilities.mjs'
import {canAim,dashboardIntent,stepDashboardCard} from './b7-dashboard.mjs'

export function previewDashboard(s,move){
 const {state:after,hits,blockedCombo=null}=stepDashboardCard(s,move)
 const h=after.heroes
 return {
  move:[...move],hits,outcome:after.outcome,blockedCombo,
  blockFirstCombo:after.outcome==='active'&&!!after.blockFirstCombo,
  boss:h.boss,ward:h.ward,crystals:after.opening?{...after.opening.crystals}:{filter:0,dax:0},
  energy:h.energy,charge:h.charge,usedBy:h.usedBy,
  team:h.team.map(({id,hp,shield})=>({id,hp,shield})),
  fire:[...h.fire],intent:dashboardIntent(after)
 }
}

// Support, scry and single-purpose effects never offer three enemy targets.
// An unavailable card or ultimate produces no actionable choices.
export function dashboardTargetMoves(s,key){
 if(s.outcome!=='active'||typeof key!=='string'||!canAim(s,key))return []
 const h=s.heroes
 if(/^![012]$/.test(key)){
  if(!canUseUltimate(h,h.team[Number(key[1])].id))return []
 }else if(!h.hand.includes(key)||cardCost(h,key)>h.energy)return []
 return dashboardIntent(s).playerTargets.map(id=>[key,id])
}

export function dashboardTargets(s,key){
 return dashboardTargetMoves(s,key).map(move=>previewDashboard(s,move))
}
