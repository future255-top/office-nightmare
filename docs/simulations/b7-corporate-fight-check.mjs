import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {checkCorporate} from './b7-corporate-entry-check.mjs'
import {choose} from './b7-corporate-cards-check.mjs'
import {verifyReply,verifyDeck,counters} from './b7-corporate-cycle-check.mjs'
import {corporateBattle,stepCorporateFight,corporateIntent,replayCorporate,fightRules} from './b7-corporate.mjs'

export function chooseFight(s,guard=false){
 if(!corporateIntent(s).pending)return choose(s)
 const hp=s.heroes.team.map(t=>t.hp)
 return ['cover',guard?hp.indexOf(Math.max(...hp)):'team']
}

export function checkCorporateFight(visit){
 const stats={...counters(),second:0,boundary:0,doors:0,team:0,guard:0,restores:0,
  orders:[{win:0,loss:0,draw:0},{win:0,loss:0,draw:0}]}
 const routes=new Set()
 let index=0
 checkCorporate((start,entry)=>{
  if(index++%4)return
  routes.add(start.route[0])
  for(const guard of [false,true]){
   let s=corporateBattle(start),second=false,door=false
   const moves=[]
   while(s.outcome==='active'){
    assert.ok(moves.length<1024)
    const m=chooseFight(s,guard)
    const step=stepCorporateFight(s,m)
    moves.push(m)
    const {state:a,result:r}=step
    if(r){
     verifyReply(s,step,stats)
     if(r.strike){
      if(second)assert.equal(r.strike.phase,2)
      if(r.strike.phase===2)second=true
      if(s.opening.before===96)stats.boundary++
      if(r.scene){
       assert.equal(door,false)
       door=true
       stats.doors++
      }
      if(r.strike.choice!==null){
       assert.ok(door)
       stats[r.strike.choice==='team'?'team':'guard']++
      }
     }
     verifyDeck(a)
    }else if(a.opening)assert.equal(a.opening.before,s.opening.before)
    s=a
   }
   const live=s.heroes.team.some(h=>h.hp)
   if(s.heroes.boss)assert.equal(live,false)
   assert.equal(s.outcome,s.heroes.boss?'loss':live?'win':'draw')
   assert.equal(corporateIntent(s),null)
   if(stats.runs%67===0){
    const log=JSON.parse(JSON.stringify({rules:fightRules,entry,moves}))
    assert.deepEqual(replayCorporate(log).final,s)
    stats.restores++
   }
   stats.runs++
   stats.moves+=moves.length
   if(second)stats.second++
   stats.orders[Number(guard)][s.outcome]++
   visit?.({start,entry,final:s,moves})
  }
 })
 assert.equal(routes.size,7)
 assert.ok(stats.exact&&stats.second&&stats.doors&&stats.guard&&stats.team&&stats.cap)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkCorporateFight()))
