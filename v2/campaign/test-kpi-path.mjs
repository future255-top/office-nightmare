import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {memory} from './inbox-fixtures.mjs'
import {thirdRoom,simulateKpi} from './kpi-fixtures.mjs'
import {kpiAttempt,kpiLoadout} from './kpi-opening.mjs'
import {contracts} from '../live/contracts.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'

function route(room,skip){
 for(const team of p.kpiPlan(room).teams){
  if(skip&&team.includes(skip))continue
  const gear=kpiLoadout(room,team)
  const run=simulateKpi(kpiAttempt(room,gear),room.difficulty)
  if(run.s.outcome==='win'&&(skip||run.s.auroraUsed))return {team,line:run.line}
 }
 throw Error('No winning trace')
}
function replay(room,{line,team},auto=false){
 const db=memory(room)
 const prepared=p.commitKitchen(db,room,['team',team,{}])??room
 assert.deepEqual(p.kitchenState(prepared).team,team)
 db.fail.add(p.checkpoint)
 assert.equal(p.confirmKpi(db,prepared),null)
 db.fail.clear()
 const start=p.confirmKpi(db,prepared)
 assert.equal(start.phase,'kpiOpening')
 assert.equal(p.currentKpi(start).battle.heroes.hand.length,5)
 assert.equal(p.commitKitchen(db,start,['contract','Home Office']),null)
 assert.equal(p.commitKpi(db,start,['aurora']),null)
 const prefix={...start,phase:'kpi',kpiLog:{v:1,events:line.slice(0,-1)}}
 const f=p.currentKpi(prefix)
 prefix.discoveries=[...new Set([...prefix.discoveries,...f.found])]
 assert.equal(p.ready(prefix),true)
 const tail=memory(prefix)
 tail.fail.add(p.checkpoint)
 assert.equal(p.commitKpi(tail,prefix,line.at(-1)),null)
 assert.deepEqual(p.readSave(tail),prefix)
 tail.fail.clear()
 const end=p.commitKpi(tail,prefix,line.at(-1))
 assert.equal(end?.phase,auto?'kpiDone':'prize10')
 assert.equal(p.commitKpi(tail,prefix,line.at(-1)),null)
 assert.equal(p.kpiVictory(end).book.stage,10)
 assert.equal(end.rescued.length,7)
 assert.ok(p.kpiInventory(end,'aurora').every(c=>!c.temporary))
 return {db:tail,end}
}
for(const [i,name] of contracts.entries())test(name+' · paid KPI, return, restored claim and optional replacement',()=>{
 const room=thirdRoom(i),copy=memory(room)
 assert.equal(p.confirmKpi(copy,room),null)
 const chosen=route(room)
 const {db,end}=replay(room,chosen)
 assert.equal(p.currentKpi(end).battle.auroraUsed,true)
 const offer=p.kpiRewards(end).find(c=>cards.find(t=>t.key===c.key).heroId!=='aurora')
 assert.ok(offer)
 const preview=p.previewKitchenReturn(db)
 db.fail.add(p.checkpoint)
 assert.equal(p.commitKpiReward(db,end,offer),null)
 assert.deepEqual(p.readSave(db),end)
 db.fail.clear()
 const done=p.commitKpiReward(db,end,offer)
 assert.equal(done.phase,'kpiDone')
 assert.equal(p.confirmKitchenReturn(db,preview,true),null)
 assert.equal(p.commitKpiReward(db,end,offer),null)
 assert.equal(done.claims.length,7)
 assert.equal(p.kpiVictory(done).book.pending,null)
 const forged=structuredClone(done)
 forged.claims.at(-1).key='missing'
 assert.equal(p.ready(forged),false)
 const wrong=structuredClone(done)
 wrong.kpiLog.events.unshift(['aurora'])
 assert.equal(p.ready(wrong),false)
 const back=p.previewKitchenReturn(db)
 assert.deepEqual(back.lost.victories,[10])
 assert.equal(back.lost.upgrade.key,offer.key)
 const again=p.confirmKitchenReturn(db,back,true)
 assert.equal(again?.phase,'room3')
 assert.deepEqual(again.claims,room.claims)
 assert.deepEqual(again.discoveries,done.discoveries)
 assert.deepEqual(p.kitchenState(again).book,p.kitchenState(room).book)
 assert.equal(p.writeSave(db,done),false)
 const badHistory=structuredClone(again)
 badHistory.thirdKitchen.events.at(-1)[1].team=['aegis','chronos','ember']
 assert.equal(p.ready(badHistory),false)
 assert.equal(p.commitKitchen(db,again,['return',null]),null)
 const resumed=p.confirmKpi(db,again)
 const interrupted=p.previewKitchenReturn(db)
 assert.equal(interrupted.lost.won,false)
 const abandoned=p.confirmKitchenReturn(db,interrupted,true)
 assert.equal(abandoned.phase,'room3')
 const revived=replay(abandoned,chosen,true).end
 assert.deepEqual(revived.claims,done.claims)
 assert.equal(p.kpiRewards(revived).length,0)
 const owner=cards.find(t=>t.key===offer.key).heroId
 const replacement=replay(again,route(again,owner))
 const choices=p.kpiRewards(replacement.end)
 assert.ok(choices.length&&!choices.some(c=>c.key===offer.key))
 assert.equal(p.commitKpiReward(replacement.db,replacement.end,offer),null)
 const paid=p.commitKpiReward(replacement.db,replacement.end,choices[0])
 assert.equal(paid.claims.length,7)
 assert.deepEqual(paid.claims.slice(0,6),done.claims.slice(0,6))
})

test('KPI loss · Aurora remains mandatory, one aid, no branch change',()=>{
 const room=thirdRoom(1),db=memory(room),{team}=route(room)
 const prep=p.commitKitchen(db,room,['team',team,{}])
 let s=p.confirmKpi(db,prep)
 for(let i=0;i<30&&p.currentKpi(s).battle.outcome==='active';i++)s=p.commitKpi(db,s,['end'])
 assert.equal(p.currentKpi(s).battle.outcome,'loss')
 assert.deepEqual(p.kpiRewards(s),[])
 assert.equal(p.kpiRetryOptions(s).length,36)
 assert.equal(p.commitKpi(db,s,['retry',['hex','aegis','ember'],{},'energy']),null)
 assert.equal(p.commitKpi(db,s,['retry',team,{},'hp']),null)
 const retry=p.commitKpi(db,s,['retry',team,{},'energy'])
 const f=p.currentKpi(retry)
 assert.equal(f.attempt,1)
 assert.equal(f.battle.auroraUsed,false)
 assert.equal(f.battle.heroes.energy,6)
 assert.equal(p.commitKitchen(db,retry,['branches',[['a','A']]]),null)
 assert.equal(p.commitKpi(db,retry,['retry',team,{},'energy']),null)
})

test('KPI · the story action never removes a second, independent barrier',async()=>{
 const {reveal,canReveal}=await import('../live/kpi-rules.mjs')
 const s={heroes:{ward:12,team:[{id:'aurora',hp:5}]},opening:{ward:12},
  tactics:{variant:'11b',oldWard:12},outcome:'active',earnedWard:true}
 assert.equal(canReveal(s),true)
 const after=reveal(s)
 assert.equal(after.heroes.ward,8)
 assert.equal(after.opening.ward,8)
 assert.equal(after.tactics.oldWard,0)
 assert.equal(s.heroes.ward,12)
 assert.equal(canReveal({...s,earnedWard:false}),false)
 assert.throws(()=>reveal(after))
})
