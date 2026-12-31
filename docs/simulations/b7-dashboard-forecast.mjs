import {dashboardIntent,stepDashboardFight as advance} from './b7-dashboard.mjs'
import {dashboardTargetMoves} from './b7-dashboard-preview.mjs'

import {projectTurn} from './b7-model-forecast.mjs'

function details(ready,after,r,first){
 const h=after.heroes
 return {
  blockedCombo:first.blockedCombo??null,
  wardAtImpact:r?.wardAtImpact??h.ward,ward:h.ward,
  crystals:r?{...r.after.crystals}:{filter:0,dax:0},
  restored:r?.restored??null,
  next:after.outcome==='active'?{energy:h.energy,loan:ready.loan,
   penalty:r.next.energyPenalty,blockFirstCombo:r.next.blockFirstCombo}:null
 }
}

export function forecastDashboard(s,move){
 return projectTurn(s,move,advance,dashboardIntent,details)
}

// Compare final health to ending now, including the cost of a new target,
// extra healing and possible cancellations. A positive delta favours play.
export function compareDashboardTargets(s,key){
 const baseline=forecastDashboard(s)
 const choices=dashboardTargetMoves(s,key).map(move=>{
  const forecast=forecastDashboard(s,move)
  const hpDelta=forecast.team.map((t,i)=>t.hp-baseline.team[i].hp)
  return {forecast,hpDelta,bossDamageDelta:baseline.boss-forecast.boss}
 })
 return {baseline,choices}
}
