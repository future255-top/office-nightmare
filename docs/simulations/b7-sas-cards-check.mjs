import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b2-cards.mjs'
import {cardCost,canUseUltimate} from './b3-abilities.mjs'
import {canAim} from './b7-model-cards.mjs'
import {movesFor} from './b7-query-cards-check.mjs'
import {checkSas} from './b7-sas-entry-check.mjs'
import {sasBattle,sasCost,sasIntent,stepSasCard} from './b7-sas.mjs'

const card=(s,k)=>byId.get(s.deck.find(c=>c.key===k).id)
export function sasMoves(s,key){
 if(sasCost(s,key)>s.heroes.energy)return []
 const choices=movesFor(s,key)
 if(!choices.length)return []
 return canAim(s,key)?sasIntent(s).playerTargets.map(t=>[key,t]):choices
}

export function choose(s,focus){
 const h=s.heroes,intent=sasIntent(s)
 const aim=focus&&intent.playerTargets.length>1?intent.playerTargets[1]:'boss'
 const i=h.team.findIndex(t=>canUseUltimate(h,t.id))
 if(i>=0)return canAim(s,'!'+i)?['!'+i,aim]:['!'+i]
 for(const key of h.hand){
  const choices=sasMoves(s,key)
  if(!choices.length)continue
  if(canAim(s,key))return [key,aim]
  if(card(s,key).target==='ally')return [key,intent.primary??intent.carrier??intent.target[0]]
  return choices[0]
 }
 return ['end']
}

// Controlled boundary probes on each verified hand. The cycle audit
// derives these states exclusively from actual actions and boss responses.
export function stage(s,turn,owner){
 const a=structuredClone(s)
 a.heroes.turn=a.opening.turn=turn
 if(turn===3)Object.assign(a.opening,{macro:owner,overflow:owner})
 if(turn===5)Object.assign(a.opening,{fatal:owner,minions:[6,6]})
 return a
}
export function checkSasCards(){
 const stats={starts:0,casts:0,quotes:0,surcharged:0,aimed:0,broken:0,excess:0}
 checkSas(entry=>{
  const s=sasBattle(entry),before=structuredClone(s)
  const late=stage(s,5,0),marked=stage(s,3,0)
  stats.starts++
  for(const key of s.heroes.hand){
   const base=cardCost(s.heroes,key),actor=card(s,key).heroId
   const extra=Number(s.heroes.team[0].id===actor)
   assert.equal(sasCost(marked,key),base+extra)
   stats.quotes++
   for(const action of sasMoves(s,key)){
    const first=stepSasCard(s,action)
    assert.equal(first.price,base)
    assert.equal(first.state.heroes.charge,base)
    stats.casts++
    if(extra){
     const paid=stepSasCard(marked,action)
     assert.equal(paid.state.heroes.energy,first.state.heroes.energy-1)
     assert.equal(paid.state.heroes.charge,base+1)
     stats.surcharged++
    }
    if(!canAim(s,key))continue
    for(const [i,target] of ['batch1','batch2'].entries()){
     const {state,hits,price}=stepSasCard(late,[key,target])
     const direct=hits.filter(hit=>hit.target===target)
     const lost=direct.reduce((sum,h)=>sum+h.lost,0)
     assert.equal(price,base)
     assert.equal(state.opening.minions[i],6-lost)
     assert.equal(state.opening.minions[1-i],6)
     assert.equal(state.heroes.boss,160-hits.filter(hit=>hit.target==='boss').reduce((n,h)=>n+h.lost,0))
     assert.equal(sasIntent(state).bonus,lost===6?6:12)
     stats.aimed++
     if(lost===6)stats.broken++
     if(direct.some(h=>h.excess))stats.excess++
    }
   }
  }
  assert.deepEqual(s,before)
 })
 assert.equal(stats.starts,4944)
 assert.ok(stats.excess&&stats.surcharged)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkSasCards()))
