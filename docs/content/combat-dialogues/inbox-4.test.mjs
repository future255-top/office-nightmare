import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync(new URL('inbox-4.json',import.meta.url)))
test('BD37 · five stalls and two matched controls, every input evaluated independently',()=>{
 assert.equal(data.routes.length,7)
 const failed=data.routes.filter(r=>r.stalled)
 assert.equal(failed.length,5)
 assert.equal(failed.flatMap(x=>x.attempts).length,30)
 for(const x of data.routes){
  assert.deepEqual(x.lockedOut,['aegis','ember'])
  for(const a of x.attempts){
   assert.deepEqual(Object.keys(a.results),Object.keys(data.totals))
   assert.equal(a.hand.length,5)
   assert.deepEqual(a.life.map(([h])=>h),data.team.split('/'))
   if(a.attempt===1)for(const mode of ['hp','energy'])assert.deepEqual(a.results.D5,a.results[mode])
  }
 }
 for(const [k,v] of Object.entries(data.totals)){
  assert.equal(v.wins,failed.flatMap(r=>r.attempts).filter(a=>a.results[k][0]==='win').length)
  assert.equal(v.routes,failed.filter(x=>x.attempts.some(a=>a.results[k][0]==='win')).length)
 }
})
