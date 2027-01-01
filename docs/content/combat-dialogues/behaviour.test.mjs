import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {modelBoss} from './adapter.mjs'
import {bosses} from './roster.mjs'
const map=JSON.parse(readFileSync(new URL('behaviour.json',import.meta.url)))
test('BD19 · explicit campaign order and 35 alternative actions',()=>{
 assert.deepEqual(map.map(x=>x.boss),bosses)
 assert.equal(new Set(map.flatMap(x=>Object.values(x.alternatives))).size,35)
 for(const x of map){
  assert.equal(modelBoss(x.model),x.boss)
  assert.ok(x.base.length>=2&&x.phase&&x.choice&&x.response)
  assert.ok(Object.keys(x.alternatives).every(k=>Number.parseInt(k)===x.model))
 }
})
test('BD29 · every mapped action was actually settled, with no undocumented extra ID',()=>{
 const results=JSON.parse(readFileSync(new URL('patterns.json',import.meta.url)))
 for(const {boss,base,alternatives} of map){
  const observed=Object.keys(results[boss].attacks)
  assert.deepEqual(observed.sort(),[...base,...Object.keys(alternatives)].sort(),boss)
 }
})
