import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {comboEvidence} from './client.mjs'
import {pairLines} from './pairs.mjs'
import {reward} from './rewards.mjs'
import {secrets} from './adapter.mjs'
const map=JSON.parse(readFileSync(new URL('v3-coverage.json',import.meta.url)))
test('BD36 · directed V3 identities for all 85 key sequences',()=>{
 const pairs=pairLines.filter(p=>p.id.endsWith('.1'))
 assert.deepEqual(map.map(x=>x.id),Array.from({length:85},(_,i)=>i+1))
 for(const {id,actors,energy} of map){
  const pair=pairs[id-1]??reward(id)
  assert.deepEqual(actors,pair?[pair.first,pair.last]:secrets[id-46])
  assert.equal(energy,pair?1:0)
 }
 assert.equal(map.filter(r=>r.opening!=='recognitionOnly').length,10)
})
test('BD36 · refund, activation, settlement, zero effect, discovery and redraw',()=>{
 const before={combos:{pairs:[],plays:[{key:'g'}]}}
 const after={combos:{pairs:[10],plays:[{key:'g'},{key:'p'}]}}
 const f={id:'p',before,after,combinations:[{id:10,pending:true,energy:1}]}
 assert.deepEqual(comboEvidence(f,[]),[])
 assert.deepEqual(comboEvidence({...f,before:after},[10]),[])
 const [armed]=comboEvidence(f,[10])
 assert.equal(armed.stage,'pending')
 assert.equal(armed.energy,1)
 assert.equal(armed.evaluated,false)
 for(const damage of [0,2]){
  const r={id:10,blocked:0,damage,healing:[0,0,0],shields:[0,0,0]}
  const [effect]=comboEvidence({id:'end',before:after,combinations:[r]},[10])
  assert.ok(effect.evaluated)
  assert.equal(effect.changed,damage>0)
  assert.equal(effect.energy,0)
 }
})
