import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b2-cards.mjs'
import {modelMoves} from './b7-model-moves.mjs'
import {checkAuditor} from './b7-auditor-entry-check.mjs'
import {auditorBattle,auditorIntent,stepAuditorCard} from './b7-auditor.mjs'

export function choose(s,last=false){
 const moves=modelMoves(s)
 if(!moves.length)return ['end']
 const ulti=moves.find(m=>m[0][0]==='!')
 if(ulti)return ulti
 const key=moves.at(last?-1:0)[0]
 if(byId.get(s.deck.find(c=>c.key===key).id).target==='ally')
  return [key,auditorIntent(s).target[0]]
 return moves.find(m=>m[0]===key)
}
export function checkCards(){
 const stats={starts:0,casts:0,targets:0,swaps:0,upgrades:0,keys:0}
 const keys=new Set()
 checkAuditor(entry=>{
  const s=auditorBattle(entry),copy=structuredClone(s)
  stats.starts++
  for(const move of modelMoves(s)){
   const [key]=move,c=s.deck.find(c=>c.key===key)
   const owner=s.heroes.team.findIndex(t=>t.id===byId.get(c.id).heroId)
   const {state:a}=stepAuditorCard(s,move)
   assert.deepEqual(a.actions,[{owner,key}])
   const preview=auditorIntent(a)
   assert.deepEqual([preview.recent,preview.distinct,preview.findings],[[key],1,0])
   assert.deepEqual(a.opening.recent,[])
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
