import test from 'node:test'
import assert from 'node:assert/strict'
import {dialogueId,dialogueMode,packetEvents} from './contracts.mjs'
import {bosses} from './catalog.mjs'
test('MP13 · 15 identities and one authoritative KS9 change',()=>{
 assert.equal(new Set(bosses.map(b=>dialogueId(b.id))).size,15)
 assert.equal(dialogueId('Replicator'),'replica')
 assert.equal(dialogueMode('daily'),'free')
 const e={type:'difficulty',mode:'campaign',difficulty:'Nadčasy',at:3,key:'a/1/difficulty/2'}
 const b={campaign:'a',visit:1,expected:1,revision:2,events:[e]}
 assert.equal(packetEvents(1,b,'x').length,1)
 assert.equal(packetEvents(1,{...b,events:[]},'x').length,0)
 assert.throws(()=>packetEvents(1,{...b,events:[e,e]},'x'))
})
import {empty,install,readSlot,fresh,validateState} from './campaign.mjs'
const route=['elixir','oracle','hex','aurora','volt','nexus','nox']
const initial=(id='run')=>fresh(id,'Pracovný deň',route)
const base=()=>install(empty(),1,initial())
test('MP14 · independent slots, common profile',()=>{
 const root=install(install(base(),2,initial('two')),3,initial('three'))
 assert.deepEqual(root.profile.slots,['run','two','three'])
 assert.throws(()=>install(root,4,initial('four')))
 const s=readSlot(root,1).current
 s.health.chronos.hp=0
 assert.throws(()=>validateState(s))
 assert.equal(readSlot(root,1).current.health.chronos.hp,32)
 for(const x of [{chapter:16},{lowest:'Nadčasy'},{team:['hex','aegis','ember']},{rescued:['oracle']}]){
   assert.throws(()=>validateState({...initial(),...x}))
 }
})
import {memory,indexed,change} from './storage.mjs'
import {submit,draft,kinds} from './autosave.mjs'
const cmd=(id,expected=0,kind='scene')=>({id,expected,kind,time:1000+expected,confirmed:true,slot:1,run:'run'})
const tick=state=>{state.playedMs++;return {state}}
test('MP15 · staged writes, stale sessions and lost acknowledgement',async()=>{
 for(const fault of ['read','before','staged','after']){
   const db=memory(base())
   const action={...cmd('award',0,'reward'),claim:'hydra'}
   db.failOnce(fault)
   await assert.rejects(submit(db,action,tick))
   const retry=await submit(db,action,tick)
   assert.equal(retry.duplicate,fault==='after')
   const saved=await db.read()
   assert.equal(saved.revision,1)
   assert.equal(saved.slots[0].current.playedMs,1)
   await assert.rejects(submit(db,{...action,id:'second',expected:1},tick),/CLAIMED/)
 }
 const db=memory(base())
 assert.equal(draft(initial(),'hero').confirmed,false)
 await assert.rejects(submit(db,{...cmd('no'),confirmed:false},tick))
 const both=await Promise.allSettled([submit(db,cmd('left'),tick),submit(db,cmd('right'),tick)])
 assert.equal(both.filter(x=>x.status==='fulfilled').length,1)
 await assert.rejects(indexed(null))
})
test('MP15 · confirmed decision coverage',async()=>{
 const db=memory(base())
 for(const kind of ['card','ulti','target','confirm','turn','rescue','conversation','difficulty','enter','scene']){
   const n=(await db.read()).revision
   const c=cmd('x'+n,n,kind)
   await submit(db,c,tick)
   assert.ok((await submit(db,c,()=>assert.fail())).duplicate)
 }
 assert.equal((await db.read()).revision,10)
})
import {preview,restorePoint} from './recovery.mjs'
test('MP16 · explicit rollback, stale plan, shared profile and claims',async()=>{
 const db=memory(base())
 const codecs={kitchen:v=>['closed','open'].includes(v),reopen:()=> 'open'}
 await submit(db,cmd('left',0,'leave'),s=>{s.kitchen='closed';s.chapter=3;return {state:s}},codecs)
 const stale=preview(await db.read(),1,'kitchen',codecs)
 await submit(db,{...cmd('claim',1,'reward'),claim:'dashboard'},s=>{
   s.chapter=5;s.owned['chrono-rez'].tier='II';s.playedMs=30;return {state:s}
 },codecs)
 const before=await db.read(),plan=preview(before,1,'kitchen',codecs)
 assert.deepEqual(plan.lost.cards,['chrono-rez'])
 assert.equal(plan.lost.elapsedMs,30)
 const options={confirm:true,id:'restore',time:4}
 await assert.rejects(restorePoint(db,plan,{...options,confirm:false},codecs),/CONFIRM/)
 await assert.rejects(restorePoint(db,stale,options,codecs),/STALE/)
 assert.deepEqual(await db.read(),before)
 await restorePoint(db,plan,options,codecs)
 assert.ok((await restorePoint(db,plan,options,codecs)).duplicate)
 const after=await db.read()
 assert.equal(after.slots[0].current.kitchen,'open')
 assert.deepEqual(after.profile,before.profile)
 await assert.rejects(submit(db,{...cmd('again',3,'reward'),claim:'dashboard'},tick,codecs),/CLAIMED/)
})
import {pack,unpack,importInto,digest,limitBytes} from './transfer.mjs'
test('MP17 · four scopes, size, bad schema, bad HP, original protected',async()=>{
 const root=install(install(base(),2,initial('two')),3,initial('three'))
 for(const scope of ['slot','campaigns','profile','full']){
   const got=unpack(empty(),pack(root,scope,2))
   assert.equal(got.slots.filter(Boolean).length,scope==='slot'?1:scope==='profile'?0:3)
   if(['full','profile'].includes(scope))assert.deepEqual(got.profile,root.profile)
 }
 const db=memory(root)
 const text=pack(root)
 for(const alter of [d=>d.version++,d=>d.rows[0].value.current.health.ember.hp=200,
   d=>d.rows[0].value.current.route[0]='x',d=>d.rows[2].slot=1,d=>d.rows[0].value.current.owned['chrono-rez'].tier='IV']){
   const {data}=JSON.parse(text)
   alter(data)
   await assert.rejects(importInto(db,0,JSON.stringify({data,check:digest(JSON.stringify(data))})))
 }
 for(const bad of ['{',text.replace('chronos','bogus'),' '.repeat(limitBytes+1),'{"constructor":true}'])
   await assert.rejects(importInto(db,0,bad))
 assert.deepEqual(await db.read(),root)
 assert.equal((await importInto(db,0,text)).revision,1)
})
import {delivery,deliver,drain} from './delivery.mjs'
test('MP18 · outbox, competing consumers, reordered delivery and crash',async()=>{
 const db=memory(base())
 const read={type:'guide',mode:'campaign',inBattle:true,key:'run/read'}
 const egg={type:'secret',mode:'campaign',key:'run/egg',area:'menu',steps:['calendar','next','next']}
 await submit(db,cmd('queue'),state=>({state,events:[read,egg,read]}),delivery)
 assert.equal((await db.read()).slots[0].pending.length,2)
 await assert.rejects(deliver(db,1,'run',2),/OUT_OF_ORDER/)
 await assert.rejects(deliver(db,1,'newRun',1),/WRONG_RUN/)
 db.failOnce('staged')
 await assert.rejects(deliver(db,1,'run',1))
 assert.equal((await db.read()).profile.achievements.length,0)
 const copy=memory(unpack(empty(),pack(await db.read()),delivery))
 const results=await Promise.allSettled([deliver(copy,1,'run',1),deliver(copy,1,'run',1)])
 assert.equal(results.filter(r=>r.value?.awards?.length).length,1)
 copy.failOnce('after')
 await assert.rejects(deliver(copy,1,'run',2))
 assert.ok((await deliver(copy,1,'run',2)).duplicate)
 assert.deepEqual(await drain(copy,1,'run'),[])
 const latest=await copy.read()
 assert.equal(latest.profile.achievements.length,2)
 assert.equal(latest.slots[0].offset,2)
 await assert.rejects(submit(copy,cmd('conflict',latest.revision),state=>({state,events:[{...read,inBattle:false}]}),delivery))
 assert.deepEqual(await copy.read(),latest)
})
import {probe} from './idb-probe.mjs'
test('MP23 · IndexedDB adapter with simulated serialized transactions only',async()=>{
 let value
 const db={
   createObjectStore(){},close(){},
   transaction(){
     let aborted=false,staged
     const tx={abort(){aborted=true},objectStore(){return {
       get(){
         const r={}
         queueMicrotask(()=>{
           r.result=structuredClone(value)
           r.onsuccess()
           if(aborted)tx.onabort()
           else{if(staged)value=structuredClone(staged);tx.oncomplete()}
         })
         return r
       },
       put(v){staged=v}
     }}}
     return tx
   }
 }
 const factory={
   open(){const req={result:db};queueMicrotask(()=>req.onsuccess());return req},
   deleteDatabase(){const req={};queueMicrotask(()=>req.onsuccess());return req}
 }
 assert.deepEqual(await probe(factory),{commits:1,stale:1,reopened:true})
})
