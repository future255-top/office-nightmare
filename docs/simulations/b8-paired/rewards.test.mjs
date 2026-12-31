import test from 'node:test'
import assert from 'node:assert/strict'
import {rewards} from './rewards.mjs'
import {total} from './sample.mjs'

test('B8.2d · 17 first attempts and 8 comparisons per seed, no duplicate control as a new attempt',()=>{
 const rows=[]
 const r=rewards([1,47,10],batch=>rows.push(batch))
 assert.equal(rows.length,3)
 assert.equal(r.variants.length,17)
 assert.equal(total(r.variants.map(x=>x.fights)),51)
 assert.equal(r.pairs.length,8)
 assert.equal(new Set(r.pairs.map(p=>p.slot)).size,8)
 assert.equal(r.pairs.some(p=>p.slot==='d'),false)
 assert.equal(total(Object.values(r.histogram)),3)
 assert.equal(total(Object.entries(r.histogram).map(([k,n])=>Number(k)*n)),total(r.variants.map(v=>v.win)))
 for(const {rows:batch} of rows){
  for(const row of batch){
   assert.deepEqual(row.record.entry.hydra,batch[0].record.entry.hydra)
   assert.deepEqual(row.record.entry.team,batch[0].record.entry.team)
  }
 }
 for(const p of r.pairs){
  const upgrade=r.variants.find(v=>v.reward.kind==='II'&&v.reward.key===p.slot)
  const swap=r.variants.find(v=>v.reward.replace===p.slot)
  assert.equal(p.replacement,swap.reward.key)
  assert.equal(p.leftOnly+p.both,upgrade.win)
  assert.equal(p.rightOnly+p.both,swap.win)
  assert.equal(p.leftOnly+p.rightOnly+p.both+p.neither,3)
  for(const {seed,upgrade,swap} of p.changed){
   const log=rows.find(r=>r.seed===seed).rows
   assert.equal(log.find(r=>r.record.entry.reward.key===p.slot).outcome,upgrade)
   assert.equal(log.find(r=>r.record.entry.reward.replace===p.slot).outcome,swap)
   assert.notEqual(upgrade,swap)
  }
 }
 assert.throws(()=>rewards([47,47]))
})
