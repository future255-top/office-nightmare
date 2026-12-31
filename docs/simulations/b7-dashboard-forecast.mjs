// One decision, then stop. Use the actual B7 transition on a branch of the
// battle. Keep impact, recovery and the next cost separate. Never return
// the branch, its draw or a confirmation token.
import {dashboardIntent,stepDashboardFight as advance} from './b7-dashboard.mjs'
import {dashboardTargetMoves} from './b7-dashboard-preview.mjs'

// Name the event that actually ended the battle. A simultaneous knockout
// still requires a counter. A burning kill prevents the strike entirely.
function finish(outcome,result){
 if(outcome==='active')return null
 if(!result)return 'card'
 if(!result.strike)return 'fire'
 return outcome==='loss'?'strike':'counter'
}

const end=['end']
export function forecastDashboard(s,move=end){
 const first=advance(s,move)
 const cast=move[0]!=='end'
 const ready=cast?first.state:s
 const {state:after,result:r}=cast&&ready.outcome==='active'?advance(ready,end):first
 const h=after.heroes
 return {
  move:[...move],outcome:after.outcome,finish:finish(after.outcome,r),
  blockedCombo:first.blockedCombo??null,nextIntent:dashboardIntent(after),
  strike:r?.strike??null,tick:r?.tick??0,
  counter:{echo:r?.echo??0,reflected:r?.reflected??0,guard:r?.guardCounter??0},
  team:h.team.map(({id,hp,shield},i)=>({
   id,before:ready.heroes.team[i].hp,blocked:r?.blocked[i]??0,lost:r?.loss[i]??0,
   impact:r?.after.life[i]??hp,hp,shield
  })),
  boss:h.boss,wardAtImpact:r?.wardAtImpact??h.ward,ward:h.ward,
  crystals:r?{...r.after.crystals}:{filter:0,dax:0},
  restored:r?.restored??null,interrupted:r?.interrupted??null,
  next:after.outcome==='active'?{energy:h.energy,loan:ready.loan,
   penalty:r.next.energyPenalty,blockFirstCombo:r.next.blockFirstCombo}:null
 }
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
