import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,act,at,back,cloneJSON,command,finish,meetingLines,memory,open,path,pick,simulateMeeting,state,team} from './meeting6.mjs'
import {engine} from './sources5.mjs'
import {clock} from './clock5.mjs'
import {three} from './three5.mjs'

test('same claim twice, different party, cancel before replacement, no second grant',async()=>{
 const db=at('meetingDone',1),initial=await db.read()
 const a=P.meetingClaim(path(initial)).confirmed
 const winner=meetingLines[1]
 await back(db)
 assert.equal(path(await db.read()).claims.length,4)
 assert.equal(state(await db.read()).claims.length,5)
 await act(db,open)
 const auto=await finish(db,winner.line)
 assert.equal(auto.phase,'meetingDone')
 assert.deepEqual(P.meetingClaim(auto).confirmed,a)
 assert.deepEqual(P.meetingRewards(auto),[])
 await back(db)
 const ids=['aegis','ember','elixir']
 const room=await act(db,team(ids))
 const {meetingAttempt}=await engine('campaign/meeting-opening')
 const {battle,seed}=meetingAttempt(room,P.kitchenState(room))
 const sim=simulateMeeting({battle,seed,difficulty:room.difficulty})
 assert.equal(sim.s.outcome,'win')
 for(let n=0;n<2;n++){
  await act(db,open)
  const p=await finish(db,sim.line)
  assert.equal(p.phase,'free7')
  assert.deepEqual(P.meetingClaim(p).previous,a)
  assert.ok(P.meetingRewards(p).every(x=>x.key!==a.key))
  await assert.rejects(api.step(db,command(await db.read()),pick(a)))
  if(!n)await back(db)
  else await act(db,pick(P.meetingRewards(p)[0]))
 }
 const saved=cloneJSON(await db.read()),p=api.restore(state(saved))
 assert.equal(p.phase,'meetingDone')
 assert.notEqual(P.meetingClaim(p).confirmed.key,a.key)
 assert.equal(saved.slots[0].receipts.filter(x=>x.claim==='stage7').length,1)
 assert.equal(saved.slots[0].delivered.filter(x=>x.id.endsWith('/clear/7')).length,1)
 assert.deepEqual(saved.profile,initial.profile)
})

test('handover, pause and restart on different seeds',async()=>{
 let db=await three(3)
 const initial=await db.read()
 assert.deepEqual([1,2,3].map(i=>path(initial,i).run.seed),[47,47,3])
 const call=async(slot,type,tick,session='A')=>clock(db,{...command(await db.read(),slot),type,tick,session})
 await call(1,'resume',30)
 await call(2,'switch',60)
 await call(2,'pause',90)
 await call(3,'resume',700)
 await call(3,'tick',710)
 db=memory(cloneJSON(await db.read()))
 await call(2,'recover',0,'B')
 await assert.rejects(call(3,'switch',711))
 await call(2,'pause',20,'B')
 const now=await db.read()
 assert.deepEqual([1,2,3].map(i=>state(now,i).playedMs-state(initial,i).playedMs),[30,50,10])
 for(const slot of [1,2,3])assert.deepEqual(path(now,slot),path(initial,slot))
})
