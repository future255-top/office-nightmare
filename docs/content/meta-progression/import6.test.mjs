import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,state,load,path,memory,cloneJSON} from './meeting6.mjs'
import {empty} from './campaign.mjs'
import {pack,unpack,importInto,digest} from './transfer.mjs'
import examples from './samples6.json' with {type:'json'}

for(const {generation,key,phase} of examples)test('all four scopes '+generation,async()=>{
 const root=load(key)
 assert.equal(path(root).phase,phase)
 for(const scope of ['full','profile','campaigns','slot']){
   const raw=pack(root,scope,1),db=memory()
   const first=await importInto(db,0,raw,api.codecs)
   if(['full','profile'].includes(scope))assert.deepEqual(first.profile,root.profile)
   if(scope!=='profile')assert.deepEqual(first.slots,root.slots)
   const twice=await importInto(db,1,raw,api.codecs)
   assert.deepEqual(twice,{...first,revision:2})
 }
})
test('untrusted backups: order of object properties vs ordered cards and branch',async()=>{
 const root=load('meetingDone0'),raw=pack(root),db=memory(root)
 const reverse=o=>Object.fromEntries(Object.entries(o).reverse())
 function edit(change){
   const {data}=JSON.parse(raw),s=data.rows[0].value.current
   const x=s.path5
   change(s,x)
   x.check=digest(JSON.stringify(x.path))
   return JSON.stringify({data,check:digest(JSON.stringify(data))})
 }
 const reordered=edit((s,x)=>{s.health=reverse(s.health);s.owned=reverse(s.owned);s.equipped=reverse(s.equipped)})
 const accepted=unpack(empty(),reordered,api.codecs)
 assert.deepEqual(state(accepted),state(root))
 assert.deepEqual(unpack(root,reordered,api.codecs).slots,root.slots)
 for(const bad of [raw.slice(0,-5),edit(s=>s.equipped.chronos.reverse()),
   edit((s,x)=>x.log.pop()),edit((s,x)=>x.path.meetingLog.events.pop()),
   edit((s,x)=>x.path.claims[4].branch='B'),edit((s,x)=>x.log.at(-1).action[1].branch='B'),
   pack(load('room20'))]){
    await assert.rejects(importInto(db,root.revision,bad,api.codecs))
    assert.deepEqual(await db.read(),root)
 }
 db.failOnce('staged')
 await assert.rejects(importInto(db,root.revision,raw,api.codecs),/FAULT_staged/)
 assert.deepEqual(await db.read(),root)
})
