import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,state,path,frame,memory,at,act,command,actions,contracts,load,origin} from './exercise5.mjs'
import {empty} from './campaign.mjs'
import {three} from './three5.mjs'
import {pack,unpack,importInto,digest} from './transfer.mjs'
import {drain} from './delivery.mjs'
test('MP63 MP52 to new evidence, three slots, full and partial, interrupted and repeated',async()=>{
 const root=await (await three()).read()
 const db=memory()
 await importInto(db,0,pack(root,'profile'),api.codecs)
 for(const i of [3,1,2])await importInto(db,(await db.read()).revision,pack(root,'slot',i),api.codecs)
 const saved=await db.read()
 assert.deepEqual(saved.slots,root.slots)
 assert.deepEqual(saved.profile,root.profile)
 const campaigns=unpack(empty(),pack(root,'campaigns'),api.codecs)
 assert.deepEqual(campaigns.slots,root.slots)
 for(const failure of ['before','checked','staged']){
   db.failOnce(failure)
   await assert.rejects(importInto(db,4,pack(root),api.codecs),/FAULT_/)
   assert.deepEqual(await db.read(),saved)
 }
 await importInto(db,4,pack(root),api.codecs)
 assert.deepEqual(await db.read(),{...saved,revision:5})
 await assert.rejects(importInto(db,4,pack(root),api.codecs),/STALE/)
 const base=await origin()
 assert.deepEqual(unpack(empty(),pack(base),api.codecs),{...base,revision:0})
 const advanced=load('room1')
 assert.deepEqual(unpack(base,pack(advanced),api.codecs).slots,advanced.slots)
})
test('MP63 full backup after authorized return, prefix and corruption checks',async()=>{
 const source=at('free6',0),older=await source.read()
 await api.confirm(source,command(older),await api.preview(source,1),true)
 const root=await source.read(),raw=pack(root),db=memory()
 const saved=await importInto(db,0,raw,api.codecs)
 assert.deepEqual(saved.slots,root.slots)
 assert.equal(path(saved).phase,'room')
 assert.equal(path(saved).claims.length,2)
 assert.equal(state(saved).claims.length,4)
 assert.deepEqual(unpack(older,raw,api.codecs).slots,root.slots)
 for(const bad of ['[',raw.slice(0,-1),pack(older),pack(load('room0'))]){
   await assert.rejects(importInto(db,1,bad,api.codecs))
   assert.deepEqual(await db.read(),saved)
 }
 for(const change of [d=>d.version++,d=>d.rows.pop(),d=>d.profile=null,
   (d,x)=>x.v++, (d,x)=>x.log.pop(),(d,x)=>x.log[1].action[1]=['end'],
   (d,x)=>x.origin.start.seed++,(d,x)=>x.path.discoveries.push(1000),
   (d,x)=>d.rows[0].value.current.health.ember.hp--]){
   const {data}=JSON.parse(raw)
   change(data,data.rows[0].value.current.path5)
   const bad=JSON.stringify({data,check:digest(JSON.stringify(data))})
   await assert.rejects(importInto(db,1,bad,api.codecs))
   assert.deepEqual(await db.read(),saved)
 }
})
test('MP63 pending queue can travel only with profile, distinct branches cannot overwrite',async()=>{
 const s=load('trace31').rows.length-3,db=at('3-1-',s)
 await act(db,actions(1,3).at(-1),1,false)
 const root=await db.read()
 assert.equal(root.slots[0].pending.length,1)
 assert.throws(()=>unpack(empty(),pack(root,'slot',1),api.codecs),/DRAIN_FIRST/)
 const restored=memory(unpack(empty(),pack(root),api.codecs))
 await drain(restored,1,'trial')
 await drain(restored,1,'trial')
 assert.equal((await restored.read()).profile.runs[0].stage,3)
 const other=at('room')
 await act(other,['commitKitchen',['contract',contracts[0]]])
 const before=await other.read()
 await assert.rejects(importInto(other,before.revision,pack(load('dashboardOpening1')),api.codecs))
 assert.deepEqual(await other.read(),before)
})
