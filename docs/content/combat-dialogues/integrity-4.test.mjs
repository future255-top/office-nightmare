import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const load=f=>JSON.parse(readFileSync(new URL(f+'.json',import.meta.url)))
test('BD39 · four ranks, 15 stages and no hidden tactical inputs',()=>{
 const old=load('visibility'),current=load('decision-4')
 assert.equal(Object.keys(current).length,15)
 for(const [id,x] of Object.entries(current)){
  for(const key of ['starts','priced','aimed'])assert.equal(x[key],old[id][key])
  assert.ok(x.observed>0)
  assert.ok(!x.fields.some(f=>/\.(hand|deck|openingHand|rng|strategy|decision|pile|future|nextDraw|seed|discard|nextAction|futureRoll|privateChoice)$/.test(f)))
  assert.equal(!!x.opaque,id==='3')
 }
})
test('BD39 · three live contracts and three dialogue memories with equal combat traces',()=>{
 const r=load('integrity-4')
 assert.equal(Object.keys(r.live).length,3)
 for(const x of Object.values(r.live)){
  assert.equal(x.checks,6912)
  assert.ok(x.hydra&&x.keeper&&x.redirects)
 }
 for(const key of ['hallucination','architect']){
  const a=r.memory[key]
  assert.equal(new Set(a.map(x=>x.index.join('/'))).size,24)
  assert.ok(a.every(x=>x.steps>0&&x.hash.length===64))
  assert.equal(a.some(x=>x.protocol),key==='architect')
 }
})
