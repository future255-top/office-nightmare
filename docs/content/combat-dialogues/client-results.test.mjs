import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const r=JSON.parse(readFileSync(new URL('client-results.json',import.meta.url)))
test('BD32 · paired client outcomes, substitutions, swaps and delayed receipts',()=>{
 assert.equal(r.all.battles,518)
 assert.equal(r.all.actions,15460)
 assert.equal(r.all.events.pending,r.all.events.settled)
 assert.ok(r.all.events.partial&&r.all.events.blocked&&r.all.events.targetChanged)
 assert.equal(Object.keys(r.contracts).length,3)
 for(const x of Object.values(r.contracts)){
  assert.equal(x.routes,72)
  assert.equal(Object.keys(x.keeperTeams).length,4)
  assert.equal(x.battles,Object.values(x.result).reduce((a,b)=>a+b))
  assert.ok(x.events.ultimate&&x.events.retry&&x.events.healing&&x.events.down)
  assert.equal(x.swaps,60)
 }
})
