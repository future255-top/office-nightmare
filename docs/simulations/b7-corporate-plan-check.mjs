import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {corporateLog,finish} from './b7-corporate-log.mjs'
import {endings,toTurn29} from './b7-corporate-endings.mjs'
import {corporatePlan} from './b7-corporate-plan.mjs'
import {corporateTurn,confirmCorporateMove} from './b7-corporate-turn.mjs'
import {replayCorporateAttempts as read} from './b7-corporate-retry.mjs'
import {completeCampaign} from './b7-corporate-win.mjs'

// Walk the common prefix once. Each step uses the public one-move API.
// Compare both to the lightweight turn view and to a single batch replay.
export function checkPlans(){
 const log=corporateLog(),stats={steps:0,signature:0,risk:0,protocol:0,door:0,covered:0,endings:{}}
 function walk(record,moves){
  for(const move of moves){
   const snapshot=JSON.parse(JSON.stringify(record))
   const {signature,risk,protocol,door,...regular}=corporatePlan(snapshot)
   assert.deepEqual(regular,corporateTurn(record))
   const {cursor,baseline,covers,actions}=regular
   assert.equal(regular.phase,'active')
   if(door){
    assert.equal(baseline,null)
    assert.deepEqual(door.actions.map(a=>a.move),actions)
    assert.deepEqual(door.immediate.map(p=>p.hp),covers.map(f=>f.team.map(t=>t.hp)))
    stats.door++
   }else if(signature){
    assert.deepEqual(signature.choices.map(p=>p.move),actions)
    assert.equal(signature.current.force,baseline.strike.force)
    stats.signature++
   }else if(risk||protocol){
    const p=(risk??protocol).baseline
    assert.deepEqual([p.boss,p.outcome,p.hp],[baseline.boss,baseline.outcome,baseline.team.map(t=>t.hp)])
    if(risk)stats.risk++
    else stats.protocol++
   }else{
    assert.equal(baseline.strike.name,'Chyba modelu')
    stats.covered++
   }
   const next=confirmCorporateMove(snapshot,cursor,move)
   assert.deepEqual(snapshot,record)
   assert.throws(()=>confirmCorporateMove(next,cursor,move))
   record=next
   stats.steps++
  }
  return record
 }
 const prefix=walk(log,toTurn29)
 for(const [result,moves] of Object.entries(endings)){
  const arrival=walk(prefix,moves)
  const expected=finish(log,result)
  const replay=read(arrival)
  assert.deepEqual(replay,read(expected))
  const view=corporatePlan(arrival)
  assert.equal(view.phase,replay.phase)
  assert.equal(!!view.cursor,result==='draw')
  if(result==='win')assert.deepEqual(completeCampaign(arrival),completeCampaign(expected))
  stats.endings[result]=view.phase
 }
 assert.ok(stats.door&&stats.covered&&stats.risk&&stats.protocol&&stats.signature)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkPlans()))
