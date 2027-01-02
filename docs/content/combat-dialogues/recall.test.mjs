import test from 'node:test'
import assert from 'node:assert/strict'
import {hint} from './recall.mjs'
test('BD23 · expire on another campaign, gap, same battle or different boss',()=>{
 const now={boss:'architect',attempt:3,battleId:'b',campaignId:'c'}
 const prev={...now,attempt:2,battleId:'a',blocked:true,hand:['hidden']}
 for(const patch of [{attempt:1},{campaignId:'d'},{boss:'hydra'},{battleId:'b'}])
  assert.equal(hint('block',now,{...prev,...patch}),null)
 assert.equal(hint('none',now,prev),null)
 assert.deepEqual(hint('recognise',now,prev),{boss:10,blocked:false})
 assert.deepEqual(hint('block',now,prev),{boss:10,blocked:true})
})
