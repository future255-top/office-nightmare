import test from 'node:test'
import assert from 'node:assert/strict'
import {ledger5} from './ledger5.mjs'
import {full} from './route7.mjs'
import {state,load,cloneJSON,memory} from './meeting6.mjs'
import {digest} from './transfer.mjs'

test('B09 cache boundary, same length, slot, revision and failed IO',async()=>{
 let calls=0
 const P={...full.P,readSave(db){calls++;return full.P.readSave(db)}}
 const api=ledger5({...full,P}),root=load('three7'),s=state(root,2)
 const check=x=>api.restore(x,root.revision)
 check(s)
 check(cloneJSON(s))
 assert.equal(calls,1)
 const wrong=cloneJSON(s)
 wrong.health.hex.hp++
 assert.throws(()=>check(wrong),/PROJECTION/)
 const x=cloneJSON(s),log=x.path5.path.auditorLog.events
 const before=JSON.stringify(log)
 assert.ok(log.some(m=>m[0]==='end'))
 log.find(m=>m[0]==='end')[0]='bad'
 assert.equal(before.length,JSON.stringify(log).length)
 x.path5.check=digest(JSON.stringify(x.path5.path))
 assert.throws(()=>check(x),/PATH_RESTORE/)
 assert.equal(calls,2)
 check(state(root,1))
 check(s)
 assert.equal(calls,4)
 api.restore(s,root.revision+1)
 assert.equal(calls,5)
 const db=memory(root)
 db.failOnce('read')
 await assert.rejects(api.preview(db,2),/FAULT_read/)
 assert.deepEqual(await db.read(),root)
 assert.equal(calls,5)
 assert.equal((await api.preview(db,2)).expected,root.revision)
 assert.equal(calls,6)
})
