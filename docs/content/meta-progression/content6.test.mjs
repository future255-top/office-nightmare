import test from 'node:test'
import assert from 'node:assert/strict'
import {api,channels,Journal} from './sources6.mjs'
import {connect,interact,cursor} from './joint6.mjs'
import {command,path,state,at,open,play,P} from './meeting6.mjs'

test('B07 optional silence and resume in room2, one shared transaction',async()=>{
 const db=at('jointRoom',0),root=await db.read(),cmd=command(root)
 db.failOnce('staged')
 await assert.rejects(api.step(db,cmd,open),/FAULT_staged/)
 assert.deepEqual(await db.read(),root)
 await api.step(db,cmd,open)
 const saved=await db.read(),d=state(saved).dialogue
 assert.equal(d.suspended,true)
 assert.equal(d.voice,null)
 assert.deepEqual(d.book,state(root).dialogue.book)
 await assert.rejects(interact(db,'take'),/NO_CONTENT/)
 await api.confirm(db,command(saved),await api.preview(db,1),true)
 const resumed=state(await db.read())
 assert.equal(resumed.dialogue.suspended,false)
 assert.deepEqual(resumed.dialogue.book,d.book)
 assert.equal(api.restore(resumed).phase,'room2')
})

test('old cursor cannot advance an Inbox retry',async()=>{
 const db=await connect(0)
 const c=cursor(state(await db.read()).dialogue)
 for(let n=0;n<40&&P.currentInbox(path(await db.read())).battle.outcome==='active';n++)
   await api.step(db,command(await db.read()),['commitInbox',['end']])
 const p=path(await db.read()),ids=P.currentInbox(p).choice.team
 assert.equal(P.currentInbox(p).battle.outcome,'loss')
 const cmd=command(await db.read())
 await api.step(db,cmd,['commitInbox',['retry',ids,{},'none']])
 const root=await db.read(),d=state(root).dialogue
 assert.equal(d.cfg.engineAttempt,1)
 await assert.rejects(interact(db,'offer',c),/STALE_CURSOR/)
 await assert.rejects(api.step(db,{...cmd,id:'late'},['commitInbox',['end']]),/STALE/)
 assert.deepEqual(await db.read(),root)
})
