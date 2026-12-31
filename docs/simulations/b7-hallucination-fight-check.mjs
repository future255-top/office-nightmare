import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {checkHallucination} from './b7-hallucination-entry-check.mjs'
import {choose} from './b7-hallucination-cards-check.mjs'
import {verifyReply,verifyDeck,counters} from './b7-hallucination-cycle-check.mjs'
import {hallucinationBattle,stepHallucinationFight,hallucinationIntent,replayHallucination,fightRules} from './b7-hallucination.mjs'

export function checkHallucinationFight(visit){
 const stats={...counters(),second:0,double:0,exact:0,cycles:0,restores:0,
  bySkip:[{win:0,loss:0,draw:0},{win:0,loss:0,draw:0}]}
 const routes=new Set()
 let index=0
 checkHallucination((start,entry)=>{
  if(index++%4)return
  routes.add(start.route[0])
  for(const skip of [false,true]){
   let s=hallucinationBattle(start),second=false
   const moves=[]
   while(s.outcome==='active'){
    assert.ok(moves.length<1024)
    const m=choose(s,false,skip)
    const step=stepHallucinationFight(s,m)
    moves.push(m)
    const {state:a,result:r}=step
    if(r){
     verifyReply(s,step,stats)
     if(r.strike){
      if(second)assert.equal(r.strike.phase,2)
      if(r.strike.phase===2)second=true
      if(s.opening.before===88)stats.exact++
      if(s.opening.check?.copies===2)stats.double++
      if(a.opening&&s.heroes.turn%3===0)stats.cycles++
     }
     verifyDeck(a)
    }else if(a.opening)assert.equal(a.opening.before,s.opening.before)
    s=a
   }
   const live=s.heroes.team.some(h=>h.hp)
   if(s.heroes.boss)assert.equal(live,false)
   assert.equal(s.outcome,s.heroes.boss?'loss':live?'win':'draw')
   assert.equal(hallucinationIntent(s),null)
   if(stats.runs%67===0){
    const log=JSON.parse(JSON.stringify({rules:fightRules,entry,moves}))
    assert.deepEqual(replayHallucination(log).final,s)
    stats.restores++
   }
   stats.runs++
   stats.moves+=moves.length
   if(second)stats.second++
   stats.bySkip[Number(skip)][s.outcome]++
   visit?.({start,entry,final:s,moves})
  }
 })
 assert.equal(routes.size,7)
 assert.ok(stats.double&&stats.exact&&stats.second&&stats.cycles)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkHallucinationFight()))
