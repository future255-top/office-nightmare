import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {indexed} from './storage.mjs'
import {simulated} from './double5.mjs'
import {load} from './meeting6.mjs'
test('MP90 memory double only, host process and DB adapter',async()=>{
 const root=load('prize80')
 const f=simulated(root),open=()=>indexed(f.factory,'test-only')
 const a=await open(),b=await open()
 const prepare=(r,op)=>JSON.parse(execFileSync(process.execPath,['idb7.mjs',op],{input:JSON.stringify(r)}))
 const v=prepare(root,'A'),w=prepare(root,'B')
 f.fail('AbortError')
 await assert.rejects(a.cas(root.revision,v),{name:'AbortError'})
 assert.deepEqual(await b.read(),root)
 const race=await Promise.allSettled([a.cas(root.revision,v),b.cas(root.revision,w)])
 assert.equal(race.filter(x=>x.status==='fulfilled').length,1)
 assert.equal(race.find(x=>x.status==='rejected').reason.message,'STALE')
 a.close()
 const c=await open(),done=await c.read()
 assert.deepEqual(done,race[0].status==='fulfilled'?v:w)
 const back=prepare(done,'return')
 await c.cas(done.revision,back)
 assert.deepEqual(await b.read(),back)
 f.upgrade()
 await assert.rejects(b.read(),{name:'InvalidStateError'})
 await assert.rejects(open(),{name:'VersionError'})
})
