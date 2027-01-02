// Standalone after three6.mjs. Slot 2 owns the claim, all writes go through ON/1.
import assert from 'node:assert/strict'
import {api,P,state,load,path,memory,cloneJSON,command,meetingLines,open,act,finish} from './meeting6.mjs'
import {importInto,pack} from './transfer.mjs'
import {clock} from './clock5.mjs'
const initial=load('three6'),phases=r=>[1,2,3].map(i=>path(r,i).phase)
assert.deepEqual(phases(initial),['free7','meetingDone','meeting'])
const savedIdentity=P.meetingClaim(path(initial,2)).confirmed
const db=memory(cloneJSON(initial))
const tick=async(slot,type,tick)=>clock(db,{...command(await db.read(),slot),type,tick,session:'demo'})
await tick(1,'resume',0)
await tick(2,'switch',125)
const plan=await api.preview(db,2)
assert.deepEqual(plan.plan.lost.victories,[7])
assert.equal(plan.plan.visit,2)
await api.confirm(db,{...command(await db.read(),2),session:'demo',tick:250},plan,true)
await tick(3,'switch',270)
await tick(3,'pause',300)
const returned=await db.read()
assert.equal(state(returned,2).claims.length,5)
assert.equal(path(returned,2).claims.length,4)
const boot=memory(cloneJSON(returned))
await act(boot,open,2)
const won=await finish(boot,meetingLines[1].line,2)
assert.equal(won.phase,'meetingDone')
assert.deepEqual(P.meetingClaim(won).confirmed,savedIdentity)
assert.deepEqual(P.meetingRewards(won),[])
const final=await boot.read(),device=memory()
const imported=await importInto(device,0,pack(final),api.codecs)
assert.deepEqual(imported,{...final,revision:1})
const after=await device.read()
for(const i of [1,2,3]){
 const delta=[125,145,30][i-1]
 assert.equal(state(after,i).playedMs,state(initial,i).playedMs+delta)
 if(i===2)continue
 const expected=cloneJSON(initial.slots[i-1])
 expected.current.playedMs+=delta
 assert.deepEqual(after.slots[i-1],expected)
}
assert.deepEqual(after.profile,initial.profile)
assert.equal(after.slots[1].receipts.filter(r=>r.claim==='stage7').length,1)
console.log(JSON.stringify({phases:[initial,returned,after].map(phases),savedIdentity,isolated:[1,3],time:[125,145,30],imported:after.revision}))
