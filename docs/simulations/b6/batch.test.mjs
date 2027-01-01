import test from 'node:test'
import assert from 'node:assert/strict'
import {runBatch} from './batch.mjs'
test('QA4 · seeded mixed histories replay across split batches',()=>{
 const total=runBatch(100),a=runBatch(50),b=runBatch(50,51)
 for(const [key,n] of Object.entries(total)){
  assert.ok(n>0,key)
  if(key!=='start')assert.equal(n,a[key]+b[key])
 }
 assert.ok(total.grants<total.claims)
})
test('QA4 · nonzero deterministic seed range',()=>{
 for(const bad of [0,-1,0.2,2**32])assert.throws(()=>runBatch(1,bad))
 assert.deepEqual(runBatch(1,20),runBatch(1,20))
})
test('QA4 · repeated campaign transitions in a long sequence',()=>{
 const stats=runBatch(1,1234567,1000)
 assert.ok(stats.resets>=10 && stats.returns>=50 && stats.grants>=10)
})
