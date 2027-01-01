import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {challengeCatalog,settleChallenges} from '../b6/challenges.mjs'
import {fragmentLoadouts} from '../b6/slots.mjs'
import {study,subset} from './slot-study.mjs'
import {campaign} from './paths.mjs'
import {rebuild} from './ledger.mjs'
import {prepare,equipped} from './fragments.mjs'

const load=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
const {index,story,returns}=load('slots')
test('B8 · paired base and claim trials cover each goal, including targeted and out-of-sample rewards',()=>{
 const ids=new Set([...Object.keys(story.goals),...Object.keys(returns.goals)])
 const targeted=load('targeted'),{join,oracle}=load('rare')
 assert.equal(targeted.length,70)
 for(const b of [2,7]){
  const earned=targeted.map(d=>d[b]).filter(t=>t.earned)
  assert.equal(earned.length,b===2?70:7)
  for(const t of earned){
   ids.add(t.goal)
   assert.ok(t.base&&t.reward)
  }
 }
 assert.equal(join.length,6)
 assert.ok(join.every(t=>t['query-join'].damage===3))
 ids.add('query-join')
 assert.equal(oracle.length,38)
 assert.ok(oracle.every(t=>t.base.drawn>0))
 assert.deepEqual(ids,new Set(Object.values(challengeCatalog).flat().map(x=>x.id)))
 for(const t of [story,returns])for(const p of Object.values(t.capacity)){
  assert.equal(p.win,p.baseWin+p.saved-p.lost)
  assert.equal(p.draw+p.incomplete,0)
 }
})
test('B8 · all 382 configurations replay and settle real actions on deal 47',()=>{
 const c=campaign(47,'elixir','average',{control:true})
 let count=0
 rebuild(10,c.record,{visit({b,a,attempt,before,moves}){
  if(b<3||a)return
  for(const ids of [[],...fragmentLoadouts({ledger:before.ledger,capacity:3})]){
   const setup=prepare(b,before,ids)
   const result=equipped(b,attempt.initial,setup,{trace:true})
   if(!ids.length){
    assert.deepEqual(result.moves,moves)
    assert.deepEqual(result.final,attempt.final)
   }
   const actual=settleChallenges(setup,before.challenges,result.steps,true)
   assert.equal(actual.outcome,result.outcome)
   count++
  }
 }})
 assert.equal(count,382)
})
test('B8 · re-run paired trial including post-finale returns from the versioned inputs',()=>{
 assert.deepEqual(index.map(([seed,rescue])=>({seed,rescue})),subset)
 const actual=study(subset[0])
 assert.equal(createHash('sha256').update(JSON.stringify(actual)).digest('hex'),index[0][2])
})
