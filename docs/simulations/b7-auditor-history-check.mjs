import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {auditorBattle} from './b7-auditor.mjs'
import {modelMoves} from './b7-model-moves.mjs'
import {checkAuditor} from './b7-auditor-entry-check.mjs'
import {inspectHand} from './b7-auditor-history.mjs'

// Controlled boundary cases on real paid hands, with a known two-key
// memory. Full playthroughs keep the actual history from earlier turns.
export function checkHistory(){
 const stats={hands:0,choices:0,repeated:0,capped:0,ulti:0}
 let i=0
 checkAuditor(entry=>{
  if(i++%19)return
  const s=auditorBattle(entry)
  const [a,b]=s.heroes.hand
  stats.hands++
  for(const [turn,findings] of [[4,0],[2,3],[3,2]]){
   Object.assign(s.opening,{turn,findings,recent:[a,b]})
   Object.assign(s.heroes,{turn,charge:6})
   const before=structuredClone(s),view=inspectHand(s)
   assert.deepEqual(view.options.map(x=>x.move),modelMoves(s))
   for(const option of view.options){
    const key=option.move[0],distance=key===b?1:key===a?2:null
    assert.equal(option.distance,distance)
    assert.equal(option.source,distance?'earlier-turn':null)
    assert.equal(option.distinctHere,true)
    assert.equal(option.added,Number(!!distance&&findings<3))
    assert.equal(option.findings,findings+option.added)
    assert.equal(option.needed,turn===2?2:null)
    stats.choices++
    if(distance)stats.repeated++
    if(distance&&findings===3)stats.capped++
    if(key.startsWith('!'))stats.ulti++
   }
   assert.deepEqual(s,before)
  }
 })
 assert.ok(stats.repeated&&stats.capped&&stats.ulti)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkHistory()))
