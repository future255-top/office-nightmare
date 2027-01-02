import assert from 'node:assert/strict'
import test from 'node:test'
import {memory,indexed} from './storage.mjs'
import {pack,importInto} from './transfer.mjs'
import {empty} from './campaign.mjs'
test('memory only, quota, unavailable, version and simultaneous writers',async()=>{
 const db=memory(),raw=pack(empty())
 await assert.rejects(indexed(null),/UNAVAILABLE/)
 const limited={read:db.read,cas:async()=>{throw new DOMException('Full','QuotaExceededError')}}
 await assert.rejects(importInto(limited,0,raw),{name:'QuotaExceededError'})
 await assert.rejects(importInto(db,0,'{}'))
 assert.deepEqual(await db.read(),empty())
 const results=await Promise.allSettled([importInto(db,0,raw),importInto(db,0,raw)])
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1)
 await assert.rejects(db.cas(1,empty()),/REVISION/)
 assert.equal((await db.read()).revision,1)
})
