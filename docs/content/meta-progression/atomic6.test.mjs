import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,at,open,play,command,path,state} from './meeting6.mjs'
import {clock} from './clock5.mjs'

test('B07 single durable write for entry, choice, clock and notice',async()=>{
 const db=at('room2',0)
 const c=command(await db.read())
 await clock(db,{...c,type:'resume',tick:40,session:'alpha'})
 const before=await db.read(),cmd={...command(before),session:'alpha',tick:120}
 db.failOnce('staged')
 await assert.rejects(api.step(db,cmd,open),/FAULT_staged/)
 assert.deepEqual(await db.read(),before)
 const v=await api.step(db,cmd,open)
 assert.equal(v.phase,'meetingOpening')
 const saved=await db.read()
 assert.equal(state(saved).playedMs,state(before).playedMs+80)
 assert.equal(saved.revision,before.revision+1)
 assert.equal(P.meetingEntry(path(saved)).battle.heroes.hand.length,5)
 assert.equal((await api.step(db,cmd,open)).duplicate,true)
 await assert.rejects(api.step(db,{...cmd,id:'old'},open),/STALE/)
 await assert.rejects(api.step(db,{...cmd,slot:2},open),/WRONG_RUN/)
 const next={...command(saved),session:'alpha',tick:150}
 await assert.rejects(api.step(db,next,play(['draw'])))
 await assert.rejects(api.step(db,{...next,confirmed:false},play(['end'])))
 assert.deepEqual(await db.read(),saved)
 const race=await Promise.allSettled([api.step(db,next,play(['end'])),api.step(db,next,play(['end']))])
 assert.equal(race.filter(x=>x.status==='fulfilled').length,1)
 const last=await db.read()
 assert.equal(path(last).meetingLog.events.length,1)
 assert.equal(state(last).playedMs,state(before).playedMs+110)
 assert.equal(api.restore(state(last)).phase,'meeting')
})
