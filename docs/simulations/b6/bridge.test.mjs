import test from 'node:test'
import assert from 'node:assert/strict'
import {bossIds} from './fragments.mjs'
import {campaignKey,identifyBattle,afterFinal,projectAttempt} from './bridge.mjs'
import {prepare,settle,json} from './challenge-fixtures.mjs'
import {clears} from './challenge-cases.mjs'

const ticket={campaignNo:1,boss:3,seed:47,attempt:1,check:1937776328,visit:2}
const challenge={campaignNo:1,boss:1}
const id=identifyBattle('demo',ticket,challenge)
test('QA6 · B5 selection belongs to a different boss and never overwrites the failed attempt',()=>{
 assert.equal(id.battleId,'demo:1/inbox/47/1/1937776328/2/hydra/1')
 assert.equal(id.encounter.bossId,'hydra')
 assert.equal(identifyBattle('demo',ticket).bossId,'inbox')
 for(const field of Object.keys(ticket)){
  const changed={...ticket,[field]:ticket[field]+1}
  assert.notEqual(identifyBattle('demo',changed).battleId,identifyBattle('demo',ticket).battleId)
 }
 assert.notEqual(identifyBattle('demo',ticket,challenge,2).battleId,id.battleId)
 assert.notEqual(identifyBattle('new',ticket,challenge).campaignId,id.campaignId)
})
test('QA6 · reject foreign, future and malformed coordinates',()=>{
 for(const bad of [{...challenge,campaignNo:2},{...challenge,boss:3},{...challenge,boss:0}])
  assert.throws(()=>identifyBattle('demo',ticket,bad))
 for(const n of [0,'1',NaN,1.5])assert.throws(()=>campaignKey('demo',n))
 assert.throws(()=>identifyBattle('demo',{...ticket,visit:0},challenge))
 assert.throws(()=>identifyBattle('demo',{...ticket,boss:11}))
 assert.throws(()=>campaignKey('run:1',1))
})
test('QA6 · post-finale is a separate return, ten destinations only',()=>{
 const ledger={campaignId:'demo:1',owned:[...bossIds]}
 for(const [i,boss] of bossIds.entries()){
  const x=afterFinal(ledger,i+1,1)
  assert.equal(x.bossId,boss)
  assert.equal(x.encounter.mode,'challenge')
 }
 assert.throws(()=>afterFinal(ledger,11,1))
 assert.throws(()=>afterFinal({...ledger,owned:bossIds.slice(0,9)},1,1))
})
test('QA6 · project verified steps without another boss response, reject missing moves or retrofitted slot',()=>{
 const s={...prepare('hydra'),campaignId:'A'}
 const steps=clears.hydra(s)
 const moves=steps.map(b=>[b.result?'end':'a'])
 const input={initial:{outcome:'active'},steps:steps.map(b=>({
  state:{outcome:b.result?.outcome??'win',heroes:b.heroes},result:b.result??null}))}
 input.final=input.steps.at(-1).state
 const before=json(input)
 const out=projectAttempt(s,input,moves)
 assert.deepEqual(settle(s,out),settle(s,steps))
 assert.deepEqual(json(input),before)
 assert.throws(()=>projectAttempt(s,input,moves.slice(1)))
 assert.throws(()=>projectAttempt({...s,campaignId:'B'},input,moves))
 assert.throws(()=>projectAttempt({...prepare('inbox',undefined,undefined,['hydra']),campaignId:'A'},input,moves))
})
