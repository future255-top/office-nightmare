import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bonus,increase,readClue} from './balance.mjs'
import {withTrialPlan,resolveTurn} from '../b4/turn.mjs'
test('ramp starts on turn four and respects individual ceilings',()=>{
 assert.deepEqual([1,3,4,5,7,9,20].map(t=>bonus('C',11,t)),[0,0,1,2,4,6,6])
 for(const i of [1,2,3,4,5,6,10])assert.equal(bonus('C',i,20),0)
 assert.equal(bonus('B',11,1),bonus('B',11,10))
 assert.equal(bonus('A',15,30),0)
})
test('pressure respects shields, never hits an extra target and resets after failure',()=>{
 const plan={forces:[5,0,0]}
 const run=()=>resolveTurn({life:[12,12,12],sh:[5,0,0],turn:4,boss:50},{},plan)
 assert.throws(()=>withTrialPlan(p=>increase(p,2),()=>{
  assert.deepEqual(run().loss,[2,0,0])
  throw Error('test exit')
 }),/test exit/)
 assert.deepEqual(run().loss,[0,0,0])
 assert.equal(run().fullBlocks,1)
})
test('reading the clue is optional at first and assumed on retry',()=>{
 assert.equal(readClue(3,0),false)
 assert.equal(readClue(4,0),true)
 assert.equal(readClue(3,1),true)
})
test('the two refinements are identical before the finale',()=>{
 for(let i=1;i<=14;i++)for(let turn=1;turn<=12;turn++)
  assert.equal(bonus('C2',i,turn),bonus('C3',i,turn))
 assert.deepEqual([12,13,14,15].map(i=>bonus('C3',i,11)),[2,4,2,1])
 assert.equal(bonus('C2',15,11),2)
})
