import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b2-cards.mjs'
import {modelMoves} from './b7-model-moves.mjs'
import {checkCorporate} from './b7-corporate-entry-check.mjs'
import {corporateBattle,corporateIntent,stepCorporateCard} from './b7-corporate.mjs'

export function choose(s,last=false){
 const moves=modelMoves(s)
 if(!moves.length)return ['end']
 const ulti=moves.find(m=>m[0][0]==='!')
 if(ulti)return ulti
 const key=moves.at(last?-1:0)[0]
 if(corporateIntent(s).target.length&&byId.get(s.deck.find(c=>c.key===key).id).target==='ally')
  return [key,corporateIntent(s).target[0]]
 return moves.find(m=>m[0]===key)
}
export function checkCards(){
 const stats={changed:0,starts:0,casts:0,targets:0,swaps:0,upgrades:0,keys:0}
 const keys=new Set()
 checkCorporate(entry=>{
  const s=corporateBattle(entry),copy=structuredClone(s)
  stats.starts++
  for(const move of modelMoves(s)){
   const [key]=move,c=s.deck.find(c=>c.key===key)
   const owner=s.heroes.team.findIndex(t=>t.id===byId.get(c.id).heroId)
   const {state:a}=stepCorporateCard(s,move)
   const preview=corporateIntent(a)
   assert.equal(a.lastActor,owner)
   assert.equal(preview.record,owner)
   assert.deepEqual(preview.target,[a.redirect??owner])
   assert.equal(a.opening.record,null)
   if(owner!==entry.announcement.record)stats.changed++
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
