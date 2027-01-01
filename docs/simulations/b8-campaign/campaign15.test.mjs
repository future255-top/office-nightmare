import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {campaign} from './campaign15.mjs'
import {allRecipes,rewardPairs} from './synergy.mjs'
test('85 recipes have distinct ids and all cards resolve',()=>{
 assert.equal(rewardPairs.length,30)
 assert.equal(new Set(allRecipes.map(x=>x.id)).size,85)
 assert.ok(allRecipes.every(x=>x.keys.every(Boolean)))
})
for(const args of [[1,'elixir',false,'keeper'],[10001,'volt',false,'none']]){
 test('campaign replay '+args.join('/'),()=>{
  const {rows,won}=campaign(...args)
  assert.ok(won)
  assert.deepEqual(rows.filter(r=>r.win).map(r=>r.stage),Array.from({length:15},(_,i)=>i+1))
  assert.ok(rows.every(r=>!r.limit&&r.team.length===3&&r.attempt<6))
  assert.ok(rows.at(-1).phase3>0)
  assert.ok(rows.every(r=>!r.memory||r.stage>=14&&r.attempt>0))
 })
}
test('stage denominators and completed campaigns reconcile',()=>{
 const x=JSON.parse(readFileSync(new URL('campaign15.json',import.meta.url)))
 let n=x.overall.n
 for(const s of x.stages){
  assert.equal(s.first,n)
  assert.ok(s.wins<=n-s.stuck)
  n-=s.stuck
 }
 assert.equal(n,x.overall.finished)
 assert.equal(x.phase3.win,n)
 assert.equal(x.attempts,x.stages.reduce((a,b)=>a+b.attempts,0))
})
