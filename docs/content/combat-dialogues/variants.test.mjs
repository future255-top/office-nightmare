import test from 'node:test'
import assert from 'node:assert/strict'
import {variant,modes} from './variants.mjs'
test('BD25 · only the last public result affects optional variation',()=>{
 for(const mode of modes){
  const exp=variant()
  exp.choose(mode,'attack',[])
  const ctx=exp.begin(5)
  const rate=()=>exp.rate(ctx,['5a'],.4,'base','other',.5)
  const first=rate()
  exp.settle(ctx,{full:true,combos:0})
  assert.equal(rate()>first,['react','strong'].includes(mode))
  exp.settle(ctx,{full:false,combos:2})
  assert.equal(rate()<first,['react','strong'].includes(mode))
  exp.settle(ctx,{full:false,combos:2})
  assert.equal(rate(),first)
  exp.choose(mode,'beginner',[])
  assert.equal(rate(),first)
  assert.equal(exp.rate(ctx,['5a'],1,'base','other',.5),1)
 }
})
