import test from 'node:test'
import assert from 'node:assert/strict'
import {common,receipts} from './fixtures5.mjs'
import {sample} from './route5.mjs'
for(const x of common())test('BD43 · '+x.contract+' · all committed commands, kitchen and rewind',()=>{
 assert.equal(x.second.phase,'room2')
 assert.equal(x.second.claims.length,4)
 assert.equal(x.second.pool.length,9)
 assert.equal(x.back.phase,'room')
 assert.equal(x.back.rescued.length,3)
 assert.deepEqual(sample(x).map(a=>a.stage),[3,4,5,6])
 for(const b of x.battles){
  assert.equal(b.start.run.seed,47)
  assert.equal(b.start.route[0],'Elixir')
  for(const r of receipts(x,b).slice(1)){
   assert.deepEqual(r.move,r.after.last.move)
   assert.deepEqual(r.before.announcement,r.after.last.announcement)
   assert.ok(r.after.last.earned.every(id=>b.end.discoveries.includes(id)))
  }
 }
})
