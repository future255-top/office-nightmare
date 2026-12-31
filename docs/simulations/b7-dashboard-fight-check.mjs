import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {dashboardBattle,dashboardIntent,fightRules,replayDashboard,stepDashboardFight} from './b7-dashboard.mjs'
import {checkDashboard} from './b7-dashboard-entry-check.mjs'
import {targets,choose,checkResponse} from './b7-dashboard-cycle-check.mjs'

export function checkFight(onVictory){
 const stats={runs:0,moves:0,responses:0,phase2:0,granted:0,blocked:{},expired:0,
  finishes:{card:0,fire:0,counter:0},reloads:0,results:targets.map(([first])=>({first,win:0,loss:0,draw:0}))}
 const seen=new Set()
 checkDashboard((entry,record)=>{
  for(const [i,order] of targets.entries()){
   let s=dashboardBattle(entry),second=false
   const moves=[]
   while(s.outcome==='active'){
    assert.ok(moves.length<512,'Fight failed to terminate')
    const phase=dashboardIntent(s).phase
    assert.equal(phase,s.opening.before<=60?2:1)
    if(second)assert.equal(phase,2)
    if(phase===2)second=true
    const action=choose(s,order)
    moves.push(action)
    const step=stepDashboardFight(s,action)
    const {state:after,blockedCombo:key,result:r}=step
    if(r){
     stats.responses++
     checkResponse(s,step)
     if(after.blockFirstCombo)stats.granted++
     if(s.blockFirstCombo)stats.expired++
     if(after.opening)assert.equal(after.opening.before,after.heroes.boss)
    }else{
     if(key){
      assert.ok(s.blockFirstCombo)
      assert.equal(key,action[0])
      stats.blocked[key]=(stats.blocked[key]??0)+1
     }
     assert.equal(after.blockFirstCombo,key?false:s.blockFirstCombo)
     if(after.opening)assert.equal(after.opening.before,s.opening.before)
    }
    if(!after.heroes.boss)stats.finishes[!r?'card':r.strike?'counter':'fire']++
    s=after
   }
   const live=s.heroes.team.some(h=>h.hp)
   if(s.heroes.boss)assert.equal(live,false)
   assert.equal(s.outcome,s.heroes.boss?'loss':live?'win':'draw')
   assert.equal(dashboardIntent(s),null)
   if(s.outcome==='win')onVictory?.({start:entry,entry:record,moves,final:s})
   stats.results[i][s.outcome]++
   stats.phase2+=Number(second)
   stats.moves+=moves.length
   stats.runs++
   const signature=i+s.outcome
   if(!seen.has(signature)||stats.runs%100===0){
    seen.add(signature)
    const log=JSON.parse(JSON.stringify({rules:fightRules,entry:record,moves}))
    assert.deepEqual(replayDashboard(log).final,s)
    stats.reloads++
   }
  }
 })
 assert.equal(stats.runs,6966)
 for(const r of stats.results)assert.equal(r.win+r.loss+r.draw,2322)
 assert.deepEqual(stats.results.map(r=>r.win),[29,832,858])
 assert.deepEqual([stats.phase2,stats.granted,stats.expired],[3988,569,35])
 assert.deepEqual(stats.blocked,{u:8,d:524,'Nexus-2':1,'Hex-2':1})
 assert.deepEqual(stats.finishes,{card:1665,fire:48,counter:6})
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkFight(),null,2))
