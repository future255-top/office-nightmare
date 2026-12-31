import test from 'node:test'
import assert from 'node:assert/strict'
import {samples,totals,contrast} from './sample.mjs'
import {rotation,schedule} from './rotation.mjs'
import {party} from '../b7-trio.mjs'

test('B8.1g · schedule is balanced across the two samples and keeps its offset after a split',()=>{
 const seeds=[...samples.original,...samples.independent]
 const plan=schedule(seeds)
 assert.deepEqual(party.map((_,i)=>plan.filter(x=>x.slot===i).length),[100,100,100])
 assert.deepEqual([...schedule(samples.original),...schedule(samples.independent,100)],plan)
 assert.deepEqual(schedule([47,1001,3]).map(x=>x.slot),[0,1,2])
 assert.throws(()=>schedule([47,47]))
 assert.throws(()=>schedule([1],-1))
})
test('B8.1g · rotate once per win, separate the other arms and keep each reward identical',()=>{
 const pairs=[]
 const r=rotation([47,7,10],1,({slot,controls,substitutions})=>{
  assert.equal(controls.length,2)
  assert.equal(substitutions.length,3)
  for(const [i,row] of substitutions.entries()){
   const control=controls.find(c=>c.record.entry.reward.key===(i===1?'v':'a'))
   const original=control.record.entry,changed=row.record.entry
   assert.deepEqual(original.team,party)
   assert.deepEqual(changed.team,party.with(i,'elixir'))
   assert.deepEqual(original.reward,changed.reward)
   assert.deepEqual(original.hydra,changed.hydra)
   assert.equal(control.strategy,row.strategy)
   if(slot===i)pairs.push([control,row])
  }
 })
 assert.equal(pairs.length,3)
 assert.deepEqual(r.primary.paired,contrast(pairs))
 assert.deepEqual(r.primary.elixir,totals(pairs.map(p=>p[1])))
 assert.deepEqual(r.primary.original,totals(pairs.map(p=>p[0])))
 assert.deepEqual(r.diagnostics.map(p=>p.elixir.fights),[3,3,3])
 assert.deepEqual(r.plan.map(p=>p.slot),[1,2,0])
})
