import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {fightRules,queryBattle,queryIntent,stepQueryFight,replayQuery} from './b7-query.mjs'
import {choose,samples} from './b7-query-cards-check.mjs'
import {counters,verifyDeck,verifyReply} from './b7-query-cycle-check.mjs'

export function checkQueryFight(visit){
 const stats={...counters(),phase2:0,longest:0,reloads:0,
  finishes:{card:0,fire:0,counter:0},orders:[{win:0,loss:0,draw:0},{win:0,loss:0,draw:0}]}
 const seen=new Set(),lengths=[]
 samples((start,entry)=>{
  for(const order of [0,1]){
   let s=queryBattle(start),second=false
   const moves=[]
   while(s.outcome==='active'){
    assert.ok(moves.length<768,'Fight did not terminate for '+JSON.stringify([entry.team,entry.reward,order]))
    const plan=queryIntent(s)
    assert.equal(plan.phase,s.opening.before<=78?2:1)
    if(second)assert.equal(plan.phase,2)
    if(plan.phase===2)second=true
    const action=choose(s,order===1)
    const step=stepQueryFight(s,action)
    moves.push(action)
    const {state:after,result:r}=step
    if(r){
     stats.turns++
     verifyReply(s,step,stats)
    }else{
     assert.equal(after.actionLoss.at(-1),s.heroes.boss-after.heroes.boss)
     if(after.opening)assert.equal(after.opening.before,s.opening.before)
    }
    if(!after.heroes.boss)stats.finishes[!r?'card':r.strike?'counter':'fire']++
    verifyDeck(after)
    s=after
   }
   const live=s.heroes.team.some(h=>h.hp)
   if(s.heroes.boss)assert.equal(live,false)
   assert.equal(s.outcome,s.heroes.boss?'loss':live?'win':'draw')
   assert.equal(queryIntent(s),null)
   stats.orders[order][s.outcome]++
   stats.phase2+=Number(second)
   stats.runs++
   lengths.push(s.heroes.turn)
   if(s.heroes.turn>stats.longest){
    stats.longest=s.heroes.turn
    stats.example={seed:start.ticket.seed,first:start.route[0],team:entry.team,reward:entry.reward,order,outcome:s.outcome}
   }
   stats.moves+=moves.length
   const signature=order+s.outcome
   if(!seen.has(signature)||stats.runs%100===0){
    const log={rules:fightRules,entry,moves}
    assert.deepEqual(replayQuery(JSON.parse(JSON.stringify(log))).final,s)
    stats.reloads++
    seen.add(signature)
   }
   visit?.({start,entry,moves,final:s})
  }
 })
 lengths.sort((a,b)=>a-b)
 stats.median=(lengths[lengths.length/2-1]+lengths[lengths.length/2])/2
 stats.p90=lengths[Math.ceil(lengths.length*.9)-1]
 stats.over30=lengths.filter(n=>n>30).length
 assert.equal(stats.runs,11824)
 assert.deepEqual(stats.orders.map(x=>[x.win,x.loss,x.draw]),[[853,5059,0],[898,5014,0]])
 assert.deepEqual(stats.finishes,{card:1674,fire:73,counter:4})
 for(const r of stats.orders)assert.equal(r.win+r.loss+r.draw,5912)
 assert.equal(Object.values(stats.finishes).reduce((a,b)=>a+b),stats.orders.reduce((n,r)=>n+r.win+r.draw,0))
 assert.ok(stats.phase2&&stats.finishes.card&&stats.finishes.fire)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkQueryFight()))
