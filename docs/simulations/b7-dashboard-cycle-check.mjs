import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {cards} from './b2-cards.mjs'
import {cardCost,canUseUltimate} from './b3-abilities.mjs'
import {dashboardBattle,dashboardIntent,canAim,stepDashboardCycle} from './b7-dashboard.mjs'
import {checkDashboard} from './b7-dashboard-entry-check.mjs'

const byKey=new Map(cards.map(c=>[c.key,c]))
export const targets=[['boss'],['filter','dax','boss'],['dax','filter','boss']]

// Fixed control policy. Only the order of enemy targets varies.
export function choose(s,order){
 const h=s.heroes,plan=dashboardIntent(s)
 const actor=h.team.findIndex(t=>canUseUltimate(h,t.id))
 const key=actor>=0?'!'+actor:h.hand.find(k=>cardCost(h,k)<=h.energy&&(k!=='Oracle-0'||h.pile.length))
 if(!key)return ['end']
 if(canAim(s,key))return [key,order.find(id=>plan.playerTargets.includes(id))]
 const card=byKey.get(key)
 if(card?.effect==='scry')return [key,0]
 if(card?.target==='ally')return [key,plan.target[0]]
 return [key]
}

export function checkResponse(s,step){
 const {result:r,state:after}=step
 const {crystals:c,before}=s.opening
 const turn=s.heroes.turn,phase=before<=60?2:1,refresh=turn%3===0,linked=!!(c.filter||c.dax)
 assert.deepEqual(r.strike,r.tick>=s.heroes.boss?null:dashboardIntent(s))
 if(after.outcome!=='active'){
  assert.deepEqual([r.restored,r.next,after.opening],[null,{energyPenalty:0,blockFirstCombo:false},null])
  return
 }
 const next={...c}
 let repair=null
 if(refresh&&linked&&phase===1){
  const key=c.filter<=c.dax?'filter':'dax'
  if(c[key]<8){
   repair={target:key,amount:8-c[key]}
   next[key]=8
  }
 }
 assert.deepEqual(r.restored,repair)
 assert.deepEqual(after.opening.crystals,next)
 assert.equal(after.heroes.ward,2*(Number(!!next.filter)+Number(!!next.dax)))
 const penalty=Number(refresh&&linked&&phase===1)
 assert.equal(after.heroes.energy,4-s.loan+s.heroes.round.bonusEnergy-penalty)
 assert.equal(after.blockFirstCombo,refresh&&linked&&phase===2)
 const alive=after.heroes.team.filter(t=>t.hp).map(t=>t.id)
 const keys=[...after.heroes.hand,...after.heroes.pile,...after.discard]
 assert.equal(new Set(keys).size,keys.length)
 assert.equal(keys.length,alive.length*3)
 assert.ok(keys.every(k=>alive.includes(byKey.get(k).heroId)))
}

export function checkCycle(){
 const stats={runs:0,moves:0,turns:0,repairs:0,interrupted:0,penalties:0,losses:0}
 checkDashboard(entry=>{
  for(const order of targets){
   let s=dashboardBattle(entry)
   stats.runs++
   while(s.outcome==='active'&&s.heroes.turn<=3){
    const step=stepDashboardCycle(s,choose(s,order))
    stats.moves++
    if(step.result){
     checkResponse(s,step)
     stats.turns++
     if(step.result.restored)stats.repairs++
     if(step.result.interrupted)stats.interrupted++
     stats.penalties+=step.result.next.energyPenalty
    }
    s=step.state
   }
   if(s.outcome==='loss')stats.losses++
  }
 })
 assert.equal(stats.runs,6966)
 assert.ok(stats.repairs&&stats.interrupted&&stats.penalties)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkCycle()))
