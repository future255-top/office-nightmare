import test from 'node:test'
import assert from 'node:assert/strict'
import {common,receipts} from './fixtures5.mjs'
import {readCommit,config5,encounter5} from './encounter5.mjs'
import {dependencies} from './route5.mjs'
const api=await dependencies(process.env.B11_ROOT)
const runs=common()
test('BD44 · every stored action, no duplicates, at most one exchange',()=>{
 let commands=0
 for(const x of runs)for(const d of x.battles){
  const rs=receipts(x,d),cfg=config5(rs[0],{run:'run'}),b=encounter5(cfg)
  for(const r of rs){
   assert.equal(b.accept({...r,source:'preview'}),null)
   const ack=b.accept(r)
   assert.ok(ack,JSON.stringify([x.contract,d.stage,r.offset,b.status()]))
   assert.equal(b.accept(r),null)
   assert.ok(ack.count<=2)
   for(let j=0;j<ack.count;j++)assert.ok(b.next(ack.view))
   assert.equal(b.next(ack.view),null)
   if(r.move)commands++
  }
 }
 assert.equal(commands,475)
})
test('BD44 · live storage check, failed write, command substitution, stale callback',()=>{
 const {p,memory}=api
 for(const {start,stage,frames} of runs[0].battles){
  const name=['Inbox','Dashboard','Query','Sas'][stage-3],db=memory(start)
  const call={stage,source:'commit',state:start}
  const entry=readCommit(p,db,call)
  assert.ok(entry)
  const b=encounter5(config5(entry,{run:'slot'}))
  assert.ok(b.accept(entry))
  const move=frames[1].last.move,commit=p['commit'+name]
  const before=b.save()
  db.fail.add(p.checkpoint)
  assert.equal(commit(db,start,move),null)
  db.fail.clear()
  assert.equal(readCommit(p,db,{...call,prior:start,move}),null)
  assert.equal(commit(db,start,['bogus']),null)
  assert.deepEqual(b.save(),before)
  const state=commit(db,start,move)
  const input={...call,state,prior:start,move}
  assert.equal(readCommit(p,db,{...input,move:['end']}),null)
  assert.equal(readCommit(p,db,call),null)
  assert.ok(b.accept(readCommit(p,db,input)))
  assert.equal(b.accept(readCommit(p,db,input)),null)
 }
})
