import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,state,path,frame,memory,at,act,lose,load,command,actions} from './exercise5.mjs'
import {preview as older} from './recovery.mjs'
import {pack,importInto} from './transfer.mjs'
async function back(db){
 const root=await db.read(),old=path(root),cmd=command(root),ticket=await api.preview(db,1)
 const {lost,restored}=ticket.plan
 assert.deepEqual(lost.rescued,old.rescued.slice(3))
 if(lost.victories)assert.deepEqual(lost.victories,old.rescued.slice(3).map((_,i)=>i+4))
 assert.deepEqual(lost.upgrades??(lost.upgrade?[lost.upgrade]:[]),old.claims.slice(2).map(c=>c.key))
 await api.confirm(db,cmd,ticket,true)
 const next=await db.read(),s=api.restore(state(next))
 assert.deepEqual(s.pool.map(h=>h.hp),restored.health.map(h=>h.hp))
 assert.deepEqual(s.discoveries,old.discoveries)
 assert.deepEqual(s.rescued,old.rescued.slice(0,3))
 assert.equal(s.claims.length,2)
 assert.equal(s.phase,'room')
 assert.deepEqual(next.profile,root.profile)
 assert.deepEqual(state(next).claims,state(root).claims)
 assert.deepEqual(state(next).team,restored.team)
 await assert.rejects(api.confirm(db,cmd,ticket,true))
 await assert.rejects(api.step(db,{...cmd,id:'delayed'},actions(1,4)[1]),/STALE/)
 assert.throws(()=>older(next,1,'previous',api.codecs),/PATH_RETURN_ONLY/)
 await assert.rejects(importInto(db,next.revision,pack(root),api.codecs))
 assert.deepEqual(await db.read(),next)
}
test('MP59 openings, active rounds, prior and paid victories, all three free6 branches',async()=>{
 for(const phase of ['dashboardOpening','dashboard','free4','dashboardDone','queryOpening','query','free5','queryDone','sasOpening','sas'])await back(at(phase))
 for(let i=0;i<3;i++)await back(at('free6',i))
 assert.equal(await api.preview(at('room2'),1),null)
 const db=at('dashboardOpening')
 await lose(db,'Dashboard')
 await back(memory(await db.read()))
 await act(db,['commitDashboard',['retry',['aegis','chronos','ember'],{},'energy']])
 await back(db)
})
test('MP59 no implicit return, explicit cancel, edited, stale, wrong slot, failed commit',async()=>{
 const db=at('dashboardOpening'),root=await db.read(),cmd=command(root)
 const ticket=await api.preview(db,1)
 await assert.rejects(api.confirm(memory(root),cmd,ticket,true))
 assert.ok((await api.confirm(db,cmd,ticket,false)).cancelled)
 await assert.rejects(api.confirm(db,cmd,ticket,true))
 await assert.rejects(api.confirm(db,{...cmd,slot:2},await api.preview(db,1),true))
 await assert.rejects(api.confirm(db,cmd,await api.preview(db,1)))
 const x=await api.preview(db,1)
 x.plan.lost.progress=99
 await assert.rejects(api.confirm(db,cmd,x,true))
 await assert.rejects(api.step(db,cmd,['kitchenReturn']))
 const y=await api.preview(db,1)
 db.failOnce('staged')
 await assert.rejects(api.confirm(db,cmd,y,true),/FAULT_/)
 assert.deepEqual(await db.read(),root)
 const z=await api.preview(db,1)
 await act(db,actions(1,4)[1])
 await assert.rejects(api.confirm(db,{...cmd,id:'expired'},z,true),/STALE/)
 assert.equal(path(await db.read()).phase,'dashboard')
})
