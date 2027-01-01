import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {routeStudy,batch,replayRoute} from './equipped-path.mjs'
import {cases} from './measure.mjs'
import {campaign} from './paths.mjs'
import {summarize} from './route-report.mjs'

const {all,samples,index}=JSON.parse(readFileSync(new URL('./routes.json',import.meta.url)))
const base=JSON.parse(readFileSync(new URL('./results.json',import.meta.url))).all.paths
const keys=['average','defender','retry']
test('B8 · four treatments start on the same 700 routes in each of three policies',()=>{
 assert.deepEqual(index.map(x=>x[0]),cases.map(c=>c.seed+'/'+c.rescue))
 let fights=0
 for(const policy of keys){
  const control=all[policy][0]
  for(const [i,t] of all[policy].entries()){
   fights+=t.attempts
   assert.equal(t.n,700)
   assert.equal(t.incomplete??0,0)
   assert.equal(control.win+t.gained-t.lost,t.win)
   assert.equal(t.win,t.cleared[10]??0)
   assert.equal(t.win,samples[0][policy][i].win+samples[1][policy][i].win)
   assert.equal(t.attempts,t.retries+Object.values(t.played).reduce((a,b)=>a+b,0))
   assert.equal(t.cleared[2],control.cleared[2])
   assert.ok(Object.values(t.byRescue).every(r=>r.n===100))
  }
  if(policy==='retry')continue
  assert.equal(base[policy].complete,control.win)
  for(const [b,r] of Object.entries(base[policy].battles)){
   assert.equal(control.played[b]??0,r.n)
   assert.equal(control.cleared[b]??0,r.win)
  }
 }
 assert.equal(fights,69662)
 assert.throws(()=>summarize([]))
})
test('B8 · replay two opposing outcomes from both sides of the comparison',()=>{
 for(const seed of [2,7]){
  const control=routeStudy(seed,'elixir','retry',0,{trace:true})
  const trial=routeStudy(seed,'elixir','retry',2,{trace:true})
  assert.equal(control.complete,seed===7)
  assert.equal(trial.complete,seed===2)
  const wire=JSON.parse(JSON.stringify(trial))
  assert.equal(replayRoute(wire).complete,trial.complete)
  const changed=wire.rows.find(t=>t.boss===3)
  changed.life[0]++
  assert.throws(()=>replayRoute(wire))
 }
})
test('B8 · unchanged health, turns and outcome against the B7 campaign on fresh first attempts',()=>{
 for(const i of [0,699]){
  const lines=batch(i)
  assert.equal(createHash('sha256').update(JSON.stringify(lines)).digest('hex'),index[i][1])
  for(const policy of keys.slice(0,2)){
   const r=lines.find(d=>!d.plan.capacity&&d.plan.policy===policy)
   const {seed,rescue}=r.plan
   const c=campaign(seed,rescue,policy)
   const summary=t=>[t.boss,t.outcome,t.life,t.turns]
   assert.deepEqual(r.rows.map(summary),c.rows.map(summary))
  }
 }
})
