import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {checkAuditor} from './b7-auditor-entry-check.mjs'
import {choose} from './b7-auditor-cards-check.mjs'
import {verifyReply,verifyDeck,counters} from './b7-auditor-cycle-check.mjs'
import {auditorBattle,stepAuditorFight,auditorIntent,replayAuditor,fightRules} from './b7-auditor.mjs'

export function checkAuditorFight(visit){
 const stats={...counters(),second:0,cap:0,exact:0,cycles:0,restores:0,
  orders:[{win:0,loss:0,draw:0},{win:0,loss:0,draw:0}]}
 const routes=new Set()
 let index=0
 checkAuditor((start,entry)=>{
  if(index++%4)return
  routes.add(start.route[0])
  for(const last of [false,true]){
   let s=auditorBattle(start),second=false
   const moves=[]
   while(s.outcome==='active'){
    assert.ok(moves.length<1024)
    const m=choose(s,last)
    const step=stepAuditorFight(s,m)
    moves.push(m)
    const {state:a,result:r}=step
    if(r){
     verifyReply(s,step,stats)
     if(r.strike){
      if(second)assert.equal(r.strike.phase,2)
      if(r.strike.phase===2)second=true
      if(s.opening.before===84)stats.exact++
      if(r.strike.findings===3)stats.cap++
      if(a.opening&&s.heroes.turn%3===0)stats.cycles++
     }
     verifyDeck(a)
    }else if(a.opening)assert.equal(a.opening.before,s.opening.before)
    s=a
   }
   const live=s.heroes.team.some(h=>h.hp)
   if(s.heroes.boss)assert.equal(live,false)
   assert.equal(s.outcome,s.heroes.boss?'loss':live?'win':'draw')
   assert.equal(auditorIntent(s),null)
   if(stats.runs%67===0){
    const log=JSON.parse(JSON.stringify({rules:fightRules,entry,moves}))
    assert.deepEqual(replayAuditor(log).final,s)
    stats.restores++
   }
   stats.runs++
   stats.moves+=moves.length
   if(second)stats.second++
   stats.orders[Number(last)][s.outcome]++
   visit?.({start,entry,final:s,moves})
  }
 })
 assert.equal(routes.size,7)
 assert.ok(stats.exact&&stats.second&&stats.cycles)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkAuditorFight()))
