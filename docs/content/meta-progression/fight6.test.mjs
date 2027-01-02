import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,act,at,cloneJSON,command,finish,memory,meetingLines,open,path,play,state,team} from './meeting6.mjs'
import {lose} from './exercise5.mjs'
import {buffer} from './sources5.mjs'

test('loss, no grant, paid retry changes party and adds one aid',async()=>{
 const db=at('room2',1)
 await act(db,open)
 const lost=await lose(db,'Meeting')
 const ids=meetingLines[1].team
 assert.notDeepEqual(P.currentMeeting(lost).choice.team,ids)
 const old=await db.read(),cmd=command(old)
 await assert.rejects(api.step(db,cmd,play(['retry',ids,{},'hp'])))
 assert.deepEqual(old,await db.read())
 assert.equal(state(old).claims.length,4)
 const action=play(['retry',ids,{},'energy'])
 await api.step(db,cmd,action)
 const r=cloneJSON(await db.read()),p=api.restore(state(r)),f=P.currentMeeting(p)
 assert.equal(f.attempt,1)
 assert.equal(f.battle.heroes.energy,6)
 assert.deepEqual(f.choice.team,ids)
 assert.ok((await api.step(memory(r),cmd,action)).duplicate)
 await assert.rejects(api.step(db,command(r),action))
 assert.deepEqual(await db.read(),r)
})

test('combo 8 deferred shield survives a restart before the boss strike',async()=>{
 const db=at('room2',2)
 await act(db,team(['chronos','oracle','nexus']))
 await act(db,open)
 const line=[["Nexus-2"],["r"],["end"],["a"],["Nexus-0",0],["Oracle-2"],["end"],["!0"],["Nexus-2"],["Oracle-1"],["Nexus-0",0],["end"],["a"],["u"],["Oracle-0",0],["r"],["Oracle-1"],["Nexus-1"],["end"],["Nexus-1"],["Oracle-0",0],["r"],["Nexus-0",0],["end"]]
 const p=await finish(db,line.slice(0,-1))
 assert.ok(P.currentMeeting(p).found.includes(8))
 const direct=P.commitMeeting(buffer(p),p,['end'])
 const r=memory(cloneJSON(await db.read()))
 await act(r,play(['end']))
 const f=P.currentMeeting(api.restore(state(await r.read())))
 assert.deepEqual(f,P.currentMeeting(direct))
 assert.ok(f.battle.heroes.team.find(h=>h.id==='chronos').shield>0)
})

test('model draw boundary in real attemptLog keeps the same attempt, aid and hand',async()=>{
 const {engine}=await import('./sources5.mjs')
 const {attemptLog}=await engine('campaign/attempt-log')
 const run=attemptLog((battle,d,seed,moves)=>({battle:{...battle,outcome:moves.length?'draw':'active'},found:[]}))
 const start=()=>({battle:{hand:['x']},seed:47,aid:'none'})
 const v=run([['end'],['draw']],'Home Office',{},start,()=>assert.fail())
 assert.equal(v.attempt,0)
 assert.deepEqual(v.battle.hand,['x'])
 assert.equal(v.help,'none')
 assert.throws(()=>run([['draw']],'Home Office',{},start))
})
