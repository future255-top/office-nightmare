import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const data=k=>JSON.parse(readFileSync(new URL(k+'.json',import.meta.url)))
const {models,combined,validation}=data('regression-4')
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0)
test('BD41 · each original fight is counted once across the three contracts',()=>{
 const fair=data('fairness-4')
 assert.deepEqual(Object.keys(models),['home','day','extra2'])
 let total=0
 for(const [key,r] of Object.entries(models)){
  assert.equal(Object.keys(r.byBoss).length,15)
  assert.equal(sum(r.byBoss),r.battles)
  assert.equal(sum(r.outcome),r.battles)
  assert.equal(r.battles,fair.byMode[key].battles)
  assert.equal(r.outcome.win,r.finished*15+(key==='extra2'?24:0))
  assert.match(r.digest,/^[0-9a-f]{64}$/)
  total+=r.battles
 }
 assert.equal(total,11630)
})
test('BD41 · disjoint client cohorts, independent timing and settlement evidence',()=>{
 const initial=data('client-results').all
 for(const k of ['routes','battles','actions','previews','done','swaps'])
  assert.equal(initial[k]+validation[k],combined[k])
 assert.equal(validation.routes,216)
 assert.equal(combined.battles,1037)
 assert.equal(combined.events.pending,combined.events.settled+validation.expired.length)
 assert.ok(validation.expired.every(x=>['burn','cardFinish','fortify'].includes(x.reason)))
 assert.equal(sum(combined.result),combined.battles)
 assert.equal(validation.timing.both,213)
 assert.equal(validation.timing.normal,236)
 assert.equal(validation.timing.long,65)
 assert.equal(validation.timing.secondHalf,64)
})
