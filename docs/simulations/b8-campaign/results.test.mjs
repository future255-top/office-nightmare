import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {cases,measure} from './measure.mjs'
import {collect} from './results.mjs'

const load=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
const {all,batches,routes,styles}=load('results'),skills=load('skills'),index=load('index')
const sum=(values,f)=>Object.values(values).reduce((n,r)=>n+f(r),0)
test('B8.2h · two batches reconcile with first attempts, replay and all seven paired arms',()=>{
 for(const [b,r] of Object.entries(all.guide)){
  assert.equal(r.stopped+r.cleared,r.first.n)
  assert.equal(r.first.win+r.retry.win,r.cleared)
  assert.equal(r.first.n,b>1?all.guide[b-1].cleared:700)
  if(b<3)continue
  const p=all.paired[b],a=skills[b].ulti
  assert.equal(p.n,r.first.n)
  assert.equal(p.n*7,a.n)
  assert.equal(a.noAccess+a.skipped+a.used,a.n)
  assert.ok(a.used>=a.chargedAgain&&a.chargedAgain>=a.second&&a.second>=a.early)
  for(const [id,t] of Object.entries(p.styles)){
   assert.equal(t.n,p.n)
   assert.equal(t.win,p.styles.average.win+t.better-t.worse)
   for(const k of ['win','loss','turns','actions','hp','fallen'])
    assert.equal(t[k],sum(batches,d=>d.paired[b].styles[id][k]))
  }
 }
 for(const s of styles){
  const p=all.paths[s]
  assert.equal(p.complete,sum(routes,r=>r.wins[s]))
  for(const [b,r] of Object.entries(p.battles)){
   assert.equal(r.n,b>1?p.battles[b-1].win:700)
   assert.equal(r.n,r.win+r.loss+r.incomplete+r.draw)
  }
 }
 assert.equal(sum(all.paired,r=>7*r.n),36687)
 assert.equal(sum(skills,r=>r.ulti.used),31496)
 assert.equal(sum(all.paths,p=>sum(p.battles,r=>r.n)),22043)
 assert.equal(sum(all.guide,r=>r.first.n+r.retry.n),10401)
})
test('B8.2h · stable input and output on both sides of the sample boundary',()=>{
 assert.deepEqual(index.map(a=>a[0]),cases.map(c=>c.seed+'/'+c.rescue))
 for(const i of [0,349,350,699]){
  const {seed,rescue}=cases[i],r=measure(seed,rescue)
  assert.equal(createHash('sha256').update(JSON.stringify(r)).digest('hex'),index[i][1])
 }
})
test('B8.2h · out-of-order, changed team, missing arm and success after a failure rejected',()=>{
 const row=measure(1,'elixir')
 for(const change of [r=>r.seed++,r=>r.version='bad',r=>r.matched[0].trials.pop(),
  r=>r.matched[0].trials[0].start[0]++,r=>r.paths[0].rows[0].outcome='loss']){
  const d=structuredClone(row);change(d)
  let calls=0
  assert.throws(()=>collect(()=>{calls++;return d}))
  assert.equal(calls,1)
 }
})
