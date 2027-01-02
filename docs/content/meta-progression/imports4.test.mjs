import test from 'node:test'
import assert from 'node:assert/strict'
import {api,through} from './helpers4.mjs'
import {P,C,local} from './fixture4.mjs'
import {empty,fresh,install,v21Battle} from './campaign.mjs'
import {memory} from './storage.mjs'
import {importProfile} from './profile.mjs'
import {inspectV21} from './legacy.mjs'
import {pack,unpack,digest,importInto} from './transfer.mjs'
test('MP46 legacy formats remain readable, no rewrite of v21',()=>{
 for(const old of [P.fresh(),P.fresh(undefined,C.contracts[1]),P.fresh(undefined,C.contracts[1],'D5')]){
   const p=P.next(P.next(P.choose(P.next(old),'Volt',47)))
   const db=local()
   assert.ok(P.writeSave(db,p))
   const records=structuredClone(db.records)
   const {source,route,party}=inspectV21(P,db)
   assert.deepEqual(db.records,records)
   assert.equal(source.mastery,undefined)
   const s=fresh('legacy',C.contracts[1],route)
   s.team=party
   s.battle=v21Battle(source,'legacy')
   const saved=install(empty(),1,s,api.codecs)
   assert.deepEqual(unpack(empty(),pack(saved),api.codecs),saved)
 }
 const old={version:1,events:[{slot:0,run:'old',type:'start',mode:'campaign',key:'old',difficulty:C.contracts[0]}]}
 assert.equal(importProfile(JSON.stringify(old)).slots[0],'old')
})
test('MP46 full, profile and slot across devices, repeated imports and faults',async()=>{
 const h=await through(1),root=await h.db.read(),text=pack(root)
 const db=memory()
 await importInto(db,0,pack(root,'profile'),api.codecs)
 await importInto(db,1,pack(root,'slot',1),api.codecs)
 const a=await importInto(db,2,text,api.codecs)
 const b=await importInto(db,3,text,api.codecs)
 assert.deepEqual({...a,revision:4},b)
 assert.deepEqual({...root,revision:4},b)
 for(const point of ['before','staged']){
   db.failOnce(point)
   await assert.rejects(importInto(db,4,text,api.codecs),/FAULT/)
   assert.deepEqual(await db.read(),b)
 }
 for(const change of [x=>x.version=2,x=>x.rows.pop(),x=>x.profile=null,x=>x.rows[0].value.current.path4.version=2,
   x=>x.rows[0].value.current.path4.idle.run.s.rng++,x=>x.rows[0].value.current.path4.log.pop(),
   x=>x.rows[0].value.receipts[0].intent='other',x=>x.rows[0].value.current.path4.start.first='Hex']){
   const {data}=JSON.parse(text)
   change(data)
   await assert.rejects(importInto(db,4,JSON.stringify({data,check:digest(JSON.stringify(data))}),api.codecs))
   assert.deepEqual(await db.read(),b)
 }
 db.failOnce('after')
 await assert.rejects(importInto(db,4,text,api.codecs),/FAULT/)
 assert.deepEqual(await db.read(),{...b,revision:5})
 await assert.rejects(importInto(db,4,text,api.codecs),/STALE/)
})
