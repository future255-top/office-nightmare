import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {through as play,memory} from './inbox-fixtures.mjs'
// Compare the stored representation. JSON omits optional undefined fields.
const through=i=>JSON.parse(JSON.stringify(play(i)))

test('reading an unchanged primary always gets a fresh copy and consults storage',()=>{
 const first=through(0),db=memory(first)
 let reads=0
 const store={getItem:k=>{reads++;return db.getItem(k)}}
 const copy=p.readSave(store)
 copy.run.seed=1
 copy.rescued.length=0
 assert.deepEqual(p.readSave(store),first)
 assert.equal(reads,2)
 const next=through(1)
 db.slots.set(p.checkpoint,JSON.stringify(next))
 assert.deepEqual(p.readSave(store),next)
 db.slots.clear()
 assert.equal(p.readSave(store),null)
})
test('changed data of the same size, failed read and fallback cannot use an old primary',()=>{
 const first=through(1),db=memory(first)
 let fail=false
 const store={getItem:k=>{if(fail)throw Error('offline');return db.getItem(k)}}
 assert.deepEqual(p.readSave(store),first)
 const raw=db.getItem(p.checkpoint)
 const damaged=raw.replace('"phase":"done"','"phase":"xxxx"')
 assert.equal(damaged.length,raw.length)
 assert.notEqual(raw,damaged)
 const other=through(0)
 db.slots.clear()
 db.slots.set(p.checkpoint,damaged)
 db.slots.set(p.safeCheckpoint,JSON.stringify(other))
 assert.deepEqual(p.readSave(store),other)
 db.slots.delete(p.safeCheckpoint)
 assert.equal(p.readSave(store),null)
 db.slots.set(p.checkpoint,raw)
 assert.deepEqual(p.readSave(store),first)
 fail=true
 assert.equal(p.readSave(store),null)
})
