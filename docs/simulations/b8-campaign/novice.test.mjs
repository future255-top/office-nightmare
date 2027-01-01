import test from 'node:test'
import assert from 'node:assert/strict'
import {aim,greeting,level,measure} from './novice.mjs'
import {readFileSync} from 'node:fs'
const team=[48,33,24].map(hp=>({hp,max:48}))
const p={target:[0],forces:[20,0,0]}
test('rank boundaries and fixed Hydra',()=>{
 assert.deepEqual(Array.from({length:10},(_,i)=>level(i+1)),[1,2,2,2,3,3,3,3,4,4])
 assert.equal(aim(1,team,p,{},0),null)
})
test('no change for area attacks, vulnerable targets or cooldown',()=>{
 assert.equal(aim(2,team,{...p,target:[0,1]}, {},0),null)
 assert.equal(aim(3,team,{...p,forces:[33,0,0]}, {},0),null)
 assert.equal(aim(4,team,p,{cool:true},0),null)
 assert.equal(aim(2,team,p,{},0.4),null)
 assert.equal(aim(2,team,p,{blocked:true},0.4),1)
})
test('short plans remain fallible and cannot chase a wounded hero',()=>{
 assert.equal(aim(3,team,p,{follow:1},0.99),1)
 assert.equal(aim(3,team,p,{follow:2},0),null)
 assert.equal(aim(2,team,p,{follow:1},0.99),null)
})
test('only final two recognise their own previous attempt',()=>{
 for(let boss=1;boss<=10;boss++){
  assert.equal(greeting(boss),null)
  assert.equal(greeting(boss,{boss:boss-1}),null)
  assert.equal(Boolean(greeting(boss,{boss})),boss>=9)
 }
})
test('reproduce paired battles, reference checks and identical memory replays',()=>{
 const data=JSON.parse(readFileSync(new URL('novice.json',import.meta.url)))
 assert.deepEqual(measure(data.seeds),data)
})
