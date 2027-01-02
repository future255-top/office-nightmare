import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {tuning,compare} from './metrics5.mjs'
test('BD51 · paired schedule and independent zero-speech control',()=>{
 const rows=tuning(),comparison=compare(rows)
 assert.deepEqual({rows,comparison},JSON.parse(readFileSync(new URL('./tuning5.json',import.meta.url))))
 const {off,reserve,salient}=comparison.modes
 assert.deepEqual(off.bins,[12,0,0,0])
 for(const results of [reserve,salient]){
  assert.equal(results.n,12)
  assert.equal(results.minGap,2)
  assert.equal(results.repeated,0)
  assert.ok(results.bins[2]>=10)
 }
})
