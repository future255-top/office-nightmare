import test from 'node:test'
import assert from 'node:assert/strict'
import {indexed} from './storage.mjs'
import {session,play} from './helpers4.mjs'
import {simulated} from './double5.mjs'
test('MP47 replacement only · abort, quota, reopen and two sessions',async()=>{
 const h=session(),start=await h.db.read()
 await h.act(play('u'))
 const state=await h.db.read()
 const fake=simulated(start)
 const a=await indexed(fake.factory),b=await indexed(fake.factory)
 for(const name of ['AbortError','QuotaExceededError','UnknownError']){
   fake.fail(name)
   await assert.rejects(a.cas(0,state),{name})
   assert.deepEqual(await b.read(),start)
 }
 const r=await Promise.allSettled([a.cas(0,state),b.cas(0,state)])
 assert.equal(r.filter(x=>x.status==='fulfilled').length,1)
 assert.equal(r.find(x=>x.status==='rejected').reason.message,'STALE')
 a.close();b.close()
 await assert.rejects(a.read(),{name:'InvalidStateError'})
 const opened=await indexed(fake.factory)
 assert.deepEqual(await opened.read(),state)
 opened.close()
})
