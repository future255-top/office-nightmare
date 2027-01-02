import assert from 'node:assert/strict'
import {ledger5} from './ledger5.mjs'
import {full,api} from './route7.mjs'
import {load,save,state,path,memory,command,P} from './meeting6.mjs'
import {pack,importInto} from './transfer.mjs'
import {playTo} from './three7.mjs'
const source=load('three7')
const slots=[1,2,3],phases=root=>slots.map(i=>path(root,i).phase)
assert.deepEqual(phases(source),['firewallDone','auditorDone','meetingDone'])
assert.equal(new Set(slots.map(i=>state(source,i).difficulty)).size,3)
console.log('start',phases(source))
const db=memory(JSON.parse(JSON.stringify(source))),slot=2
const plan=await api.preview(db,slot)
assert.deepEqual(plan.plan.lost.victories,[7,8,9])
await api.confirm(db,command(source,slot),plan,true)
const room=await db.read()
save('back7',room)
assert.equal(path(room,slot).phase,'room2')
assert.equal(path(room,slot).claims.length,4)
assert.equal(state(room,slot).claims.length,6)
console.log('return',phases(room))
const boot=memory(room)
await playTo(boot,slot,9,true)
const done=await boot.read(),p=path(done,slot)
assert.deepEqual(P.auditorVictory(p).free,P.auditorVictory(path(source,slot)).free)
assert.deepEqual(p.claims,path(source,slot).claims)
assert.deepEqual(state(done,slot).claims,state(source,slot).claims)
for(const r of [room,done]){
 for(const i of [0,2])assert.deepEqual(r.slots[i],source.slots[i])
 assert.deepEqual(r.profile,source.profile)
}
save('rewin7',done)
console.log('replay',phases(done),P.auditorVictory(p).free)
const archive=pack(done),empty=memory(),fresh=ledger5(full)
await importInto(empty,0,archive,fresh.codecs)
const copy=await empty.read()
assert.deepEqual(copy,{...done,revision:1})
for(const i of slots)assert.deepEqual(fresh.restore(state(copy,i)),path(done,i))
for(const scope of ['campaigns','profile','slot']){
 const r=await importInto(memory(),0,pack(done,scope,slot),fresh.codecs)
 if(scope==='profile')assert.deepEqual(r.profile,done.profile)
 else if(scope==='campaigns')assert.deepEqual(r.slots,done.slots)
 else assert.deepEqual(r.slots,[null,done.slots[1],null])
}
console.log('PASS demo7 · in-memory ON/1',phases(copy),Buffer.byteLength(archive))
