import test from 'node:test'
import assert from 'node:assert/strict'
import {api} from './route7.mjs'
import {load,state,path,memory} from './meeting6.mjs'
import {empty} from './campaign.mjs'
import {pack,unpack,digest,importInto} from './transfer.mjs'
test('B09 all scopes, invariant owner after verified replay and atomic rejection',async()=>{
 const root=load('auditorDone0')
 for(const scope of ['full','profile','campaigns','slot']){
   const raw=pack(root,scope,1),db=memory()
   const imported=await importInto(db,0,raw,api.codecs)
   if(scope!=='profile')assert.deepEqual(imported.slots,root.slots)
   if(['full','profile'].includes(scope))assert.deepEqual(imported.profile,root.profile)
   assert.deepEqual(await importInto(db,1,raw,api.codecs),{...imported,revision:2})
 }
 const db=memory(load('base70')),original=await db.read()
 const raw=pack(root,'slot',1)
 function bad(edit){
   const {data}=JSON.parse(raw)
   edit(data,data.rows[0],state(root))
   return JSON.stringify({data,check:digest(JSON.stringify(data))})
 }
 for(const input of [raw.slice(0,-10),bad(d=>d.version++),bad((d,r)=>r.slot=2),
   bad((d,r)=>r.value.current.run='stolen'),
   bad((d,r)=>r.value.delivered[0].hash='00000000'),
   bad((d,r)=>r.value.current.path5.log.pop()),
   bad((d,r)=>r.value.current.path5.log.at(-1).action=['commitAuditor',['end','hex']]),
   bad((d,r)=>r.value.receipts.pop()),
   bad((d,r)=>r.value.current.equipped.hex.reverse())]){
    await assert.rejects(importInto(db,original.revision,input,api.codecs))
    assert.deepEqual(await db.read(),original)
 }
 assert.throws(()=>unpack(empty(),bad((d,r)=>r.slot=2),api.codecs),/OWNER/)
 db.failOnce('staged')
 await assert.rejects(importInto(db,original.revision,raw,api.codecs),/FAULT_staged/)
 assert.deepEqual(await db.read(),original)
})
test('MP52 original slot survives, changed destination cannot claim the Hydra receipt',()=>{
 const root=load('inboxOpening0')
 const raw=pack(root,'slot',1),{data}=JSON.parse(raw)
 assert.deepEqual(unpack(empty(),raw,api.codecs).slots,root.slots)
 data.rows[0].slot=2
 const bad=JSON.stringify({data,check:digest(JSON.stringify(data))})
 assert.throws(()=>unpack(empty(),bad,api.codecs),/OWNER/)
})
