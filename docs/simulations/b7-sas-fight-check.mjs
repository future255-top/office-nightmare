import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {checkSas} from './b7-sas-entry-check.mjs'
import {choose} from './b7-sas-cards-check.mjs'
import {verifyDeck,verifyReply} from './b7-sas-cycle-check.mjs'
import {sasBattle,stepSasFight,sasIntent,replaySas,fightRules} from './b7-sas.mjs'

export function checkSasFight(visit){
 const stats={runs:0,moves:0,turns:0,macros:0,marked:0,merged:0,warnings:0,double:0,
  phase2:0,second:0,replays:0,resets:0,broken:0,finishes:{card:0,fire:0,counter:0},
  orders:[{win:0,loss:0,draw:0},{win:0,loss:0,draw:0}]}
 const lengths=[],seen=new Set()
 checkSas((start,entry)=>{
  for(const focus of [false,true]){
   let s=sasBattle(start),second=false
   const moves=[]
   while(s.outcome==='active'){
    assert.ok(moves.length<1024,'Fight failed to terminate')
    const phase=sasIntent(s).phase
    assert.equal(phase,s.opening.before<=80?2:1)
    if(second)assert.equal(phase,2)
    if(phase===2)second=true
    const action=choose(s,focus)
    const step=stepSasFight(s,action)
    const {state:after,result:r}=step
    moves.push(action)
    if(r){
     stats.turns++
     verifyReply(s,step,stats)
     if(after.opening&&s.heroes.turn%5===0){
      const o=after.opening
      assert.deepEqual([o.macro,o.overflow,o.merged,o.fatal,o.minions],[null,null,null,null,[0,0]])
      assert.deepEqual(sasIntent(after).playerTargets,['boss'])
      stats.resets++
     }
    }else{
     if(after.opening)assert.equal(after.opening.before,s.opening.before)
     const target=action[1]
     if(after.opening&&(target==='batch1'||target==='batch2')&&!sasIntent(after).playerTargets.includes(target))
      stats.broken++
    }
    if(!after.heroes.boss)stats.finishes[!r?'card':r.strike?'counter':'fire']++
    verifyDeck(after)
    s=after
   }
   const live=s.heroes.team.some(t=>t.hp)
   if(s.heroes.boss)assert.equal(live,false)
   assert.equal(s.outcome,s.heroes.boss?'loss':live?'win':'draw')
   assert.equal(sasIntent(s),null)
   stats.runs++
   stats.moves+=moves.length
   stats.second+=Number(second)
   stats.orders[Number(focus)][s.outcome]++
   lengths.push(s.heroes.turn)
   const sig=String(focus)+s.outcome
   if(!seen.has(sig)||stats.runs%100===0){
    seen.add(sig)
    const record=JSON.parse(JSON.stringify({rules:fightRules,entry,moves}))
    assert.deepEqual(replaySas(record).final,s)
    stats.replays++
   }
   visit?.({start,entry,moves,final:s})
  }
 })
 lengths.sort((a,b)=>a-b)
 stats.longest=lengths.at(-1)
 stats.median=(lengths[lengths.length/2-1]+lengths[lengths.length/2])/2
 assert.equal(stats.runs,9888)
 for(const x of stats.orders)assert.equal(x.win+x.draw+x.loss,4944)
 assert.equal(Object.values(stats.finishes).reduce((a,b)=>a+b),stats.orders.reduce((n,r)=>n+r.win+r.draw,0))
 assert.ok(stats.second&&stats.resets&&stats.broken)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkSasFight()))
