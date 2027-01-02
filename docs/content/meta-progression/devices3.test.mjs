import test from 'node:test'
import assert from 'node:assert/strict'
import {empty,fresh,install} from './campaign.mjs'
import {submit} from './autosave.mjs'
import {difficulties} from './catalog.mjs'
import {memory} from './storage.mjs'
import {pack,digest,importInto} from './transfer.mjs'
import {delivery,deliver} from './delivery.mjs'
import {route} from './.inputs/mp3/docs/content/kitchen-story/rescues.mjs'
function source(){
 let root=empty()
 for(const [i,h] of ['aurora','volt','nox'].entries())root=install(root,i+1,fresh('d'+i,difficulties[i],route(h)))
 return root
}
const cmd={confirmed:true,run:'d0',slot:1,expected:0,id:'buy',time:7,kind:'reward',claim:'one'}
const apply=state=>({state:{...state,playedMs:20}})
function alter(raw,fn){
 const {data}=JSON.parse(raw)
 fn(data)
 return JSON.stringify({data,check:digest(JSON.stringify(data))})
}
test('profile first, then 3 slots in arbitrary order, and complete copy',async()=>{
 const a=memory(source()),b=memory()
 await submit(a,cmd,apply)
 const root=await a.read()
 await importInto(b,0,pack(root,'profile'))
 for(const i of [3,1,2])await importInto(b,(await b.read()).revision,pack(root,'slot',i))
 assert.deepEqual(await b.read(),{...root,revision:4})
 assert.deepEqual(await importInto(memory(),0,pack(root)),root)
 assert.deepEqual((await importInto(memory(),0,pack(root,'campaigns'))).slots,root.slots)
 await assert.rejects(submit(b,{...cmd,expected:4,id:'duplicate'},apply),/CLAIMED/)
})
test('divergent profile, checkpoint, truncated, future and interrupted imports preserve last good state',async()=>{
 const db=memory(source())
 await submit(db,cmd,apply)
 const good=await db.read(),raw=pack(good)
 const conflict=source()
 conflict.profile.log[0].difficulty=difficulties[2]
 const invalid=[raw.slice(0,-4),raw.replace('aurora','oracle'),pack(conflict,'profile'),pack(source()),
   ...[d=>d.version++,d=>d.rows.splice(1,1),d=>d.rows[1].value.current.run='wrong',
   d=>d.rows[0].value.previous=null,d=>d.rows[0].value.receipts[0].id='other',
   d=>d.rows[0].value.current.claims=[],d=>d.rows[0].value.current.owned=null].map(f=>alter(raw,f))]
 for(const text of invalid){
   await assert.rejects(importInto(db,1,text,delivery))
   assert.deepEqual(await db.read(),good)
 }
 db.failOnce('staged')
 await assert.rejects(importInto(db,1,raw,delivery),/FAULT/)
 assert.deepEqual(await db.read(),good)
})
test('outbox must travel with profile until acknowledged',async()=>{
 const a=memory(source()),b=memory()
 await submit(a,cmd,s=>({...apply(s),events:[{type:'guide',mode:'campaign',key:'guide',inBattle:true}]}),delivery)
 const sourceState=await a.read()
 await assert.rejects(importInto(b,0,pack(sourceState,'campaigns'),delivery),/DRAIN_FIRST/)
 await importInto(b,0,pack(sourceState),delivery)
 await deliver(b,1,'d0',1)
 assert.equal((await deliver(b,1,'d0',1)).duplicate,true)
 const after=await b.read()
 await assert.rejects(importInto(b,2,pack(sourceState),delivery))
 assert.deepEqual(await b.read(),after)
})
