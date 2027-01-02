import test from 'node:test'
import assert from 'node:assert/strict'
import {api,go,auditorLines} from './route7.mjs'
import {P,state,path,command,memory,load,save} from './meeting6.mjs'
import fallen from './fallen7.json' with {type:'json'}
const start=t=>['confirmAuditor',t,{}]
test('mandatory Hex in three positions, equipment and permanent book stay separate',async()=>{
 const root=load('firewallDone0'),p=path(root),win=P.firewallVictory(p),prior=structuredClone(win)
 assert.equal(P.auditorPlan(p).mandatory,'hex')
 const db=memory(root)
 await assert.rejects(go(db,start(['chronos','aegis','ember'])))
 assert.deepEqual(await db.read(),root)
 for(let pos=0;pos<3;pos++){
   const team=auditorLines[0].team.filter(t=>t!=='hex')
   team.splice(pos,0,'hex')
   const gear=P.previewAuditor(p,team,{})
   assert.ok(!('hand' in gear))
   assert.equal(gear.temporaryKey,'Hex-0')
   const trial=memory(root)
   await go(trial,start(team))
   const r=await trial.read(),s=state(r),q=api.restore(s)
   assert.deepEqual(P.currentAuditor(q).choice,gear)
   assert.equal(P.auditorInventory(q,'hex').find(c=>c.key==='Hex-0').temporary,true)
   assert.equal(s.owned['hex-zapis-do-knihy'].tier,'I')
   assert.deepEqual(P.auditorEntry(q).battle,P.currentAuditor(q).battle)
   await assert.rejects(go(trial,start(team)))
   assert.deepEqual(await trial.read(),r)
 }
 assert.deepEqual(P.firewallVictory(path(await db.read())),prior)
})
test('real B08 victory with fallen Hex, recovery only on entry',async()=>{
 const db=memory(load('base70'))
 await go(db,['confirmFirewall',fallen.team,{}])
 for(const move of fallen.line)await go(db,['commitFirewall',move])
 const p=path(await db.read())
 assert.ok(P.firewallVictory(p).down.includes('hex'))
 const paid=await go(db,['commitFirewallReward',P.firewallRewards(p).find(c=>!c.key.startsWith('Hex-'))])
 const source=await db.read(),plan=P.auditorPlan(paid)
 assert.ok(plan.recovered)
 assert.equal(plan.hp.hex.hp,15)
 assert.equal(state(source).health.hex.down,true)
 const after=await go(db,start(plan.teams[0]))
 assert.equal(P.currentAuditor(after).choice.recovered,true)
 assert.deepEqual(state(await db.read()).health.hex,{hp:15,down:false,injured:false})
 assert.deepEqual(after.pool,paid.pool)
 assert.deepEqual(api.restore(state(source)),paid)
})
