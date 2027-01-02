import test from 'node:test'
import assert from 'node:assert/strict'
import {indexed} from './storage.mjs'
import {simulated} from './double5.mjs'
import {api,command,load,path} from './exercise5.mjs'
test('MP64 simulated IDB only, two clients, abort, reopen, upgrade while open',async()=>{
 const root=load('free60'),fake=simulated(root)
 const open=()=>indexed(fake.factory,'simulated')
 const a=await open(),b=await open()
 const enter=['commitKitchen',['enter']]
 for(const error of ['AbortError','QuotaExceededError']){
   fake.fail(error)
   await assert.rejects(api.step(a,command(root),enter),{name:error})
   assert.deepEqual(await b.read(),root)
 }
 const t=await api.preview(b,1)
 const results=await Promise.allSettled([api.step(a,command(root),enter),api.confirm(b,command(root),t,true)])
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1)
 assert.equal(results.find(x=>x.status==='rejected').reason.message,'STALE')
 const committed=await b.read()
 assert.equal(committed.revision,root.revision+1)
 assert.ok(['room','room2'].includes(path(committed).phase))
 a.close()
 const reopened=await open()
 assert.deepEqual(await reopened.read(),committed)
 fake.upgrade()
 for(const conn of [b,reopened])await assert.rejects(conn.read(),{name:'InvalidStateError'})
 await assert.rejects(open(),{name:'VersionError'})
})
