import assert from 'node:assert/strict'
import {byId} from './b2-cards.mjs'
import {pathToFileURL} from 'node:url'
import {offer} from './b4/hallucination.mjs'
import {checkHallucination} from './b7-hallucination-entry-check.mjs'
import {hallucinationMoves,hallucinationCost,hallucinationBattle,hallucinationIntent,stepHallucinationCard} from './b7-hallucination.mjs'

export function choose(s,last=false,skip=false){
 if(hallucinationIntent(s)?.pending){
  const marks=offer(s.opening).cards.flatMap((c,i)=>c.clock!==c.reflection?[i]:[])
  return ['mirror',skip?[]:marks]
 }
 const moves=hallucinationMoves(s)
 if(!moves.length)return ['end']
 const ulti=moves.find(m=>m[0][0]==='!')
 if(ulti)return ulti
 const key=moves.at(last?-1:0)[0]
 if(byId.get(s.deck.find(c=>c.key===key).id).target==='ally')
  return [key,hallucinationIntent(s).target[0]]
 return moves.find(m=>m[0]===key)
}
export function checkCards(){
 const stats={starts:0,casts:0,targets:0,swaps:0,upgrades:0,learned:0,keys:0}
 const keys=new Set()
 checkHallucination(entry=>{
  const before=hallucinationBattle(entry)
  const {state:s}=stepHallucinationCard(before,choose(before)),copy=structuredClone(s)
  assert.deepEqual(s.heroes,before.heroes)
  assert.equal(hallucinationIntent(s).force,16)
  stats.starts++
  for(const move of hallucinationMoves(s)){
   const [key]=move,c=s.deck.find(c=>c.key===key)
   const {state:a}=stepHallucinationCard(s,move)
   assert.equal(a.heroes.charge,hallucinationCost(s,key))
   assert.equal(a.heroes.hand.includes(key),false)
   assert.deepEqual(a.opening.learned,a.previousDirect?[key]:[])
   stats.learned+=a.opening.learned.length
   if(move.length>1)stats.targets++
   if(c.slot!==key)stats.swaps++
   if(c.tier==='II')stats.upgrades++
   stats.casts++
   keys.add(key)
  }
  assert.deepEqual(s,copy)
 })
 stats.keys=keys.size
 assert.ok(stats.swaps&&stats.upgrades&&stats.targets)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkCards()))
