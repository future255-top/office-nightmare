import test from 'node:test'
import assert from 'node:assert/strict'
import {comparePrefix} from './cohort.mjs'
import {readFileSync} from 'node:fs'
test('BD20 · incomplete prefixes and mandatory phases',()=>{
 assert.deepEqual(comparePrefix([[['a'],['a']],[['a','b'],['a','x']]],2),[0,1])
 const data=JSON.parse(readFileSync(new URL('patterns.json',import.meta.url)))
 assert.equal(Object.keys(data).length,15)
 assert.equal(Object.values(data).reduce((s,r)=>s+r.fights,0),5817)
 for(const r of Object.values(data)){
  assert.equal(r.reroll.pairs,28)
  assert.equal(Object.values(r.attacks).reduce((a,b)=>a+b),r.resolved)
  for(const p of Object.values(r.phases))
   assert.equal(Object.values(p.freq).reduce((a,b)=>a+b),Object.values(p.options).reduce((a,b)=>a+b))
 }
})
