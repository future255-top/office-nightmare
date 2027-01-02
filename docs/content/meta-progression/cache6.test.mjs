import test from 'node:test'
import assert from 'node:assert/strict'
import {ledger5} from './ledger5.mjs'
import {deps} from './sources5.mjs'
import {state,load,cloneJSON} from './meeting6.mjs'
import {digest} from './transfer.mjs'
test('one validated revision only, recheck every projection and changed path',()=>{
 let calls=0
 const P={...deps.P,readSave(db){calls++;return deps.P.readSave(db)}}
 const api=ledger5({...deps,P}),root=load('meetingDone0'),s=state(root)
 const check=x=>api.restore(x,root.revision)
 check(s)
 check(cloneJSON(s))
 assert.equal(calls,1)
 const wrong=cloneJSON(s)
 wrong.health.nox.hp--
 assert.throws(()=>check(wrong),/PROJECTION/)
 assert.equal(calls,1)
 const damaged=cloneJSON(s)
 damaged.path5.path.meetingLog.events.pop()
 damaged.path5.check=digest(JSON.stringify(damaged.path5.path))
 assert.throws(()=>check(damaged),/PATH_RESTORE/)
 assert.equal(calls,2)
 api.restore(s,root.revision+1)
 assert.equal(calls,3)
 api.restore(s)
 assert.equal(calls,4)
})
