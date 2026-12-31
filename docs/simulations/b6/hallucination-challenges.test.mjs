import test from 'node:test'
import assert from 'node:assert/strict'
import {prepare, settle, checkCampaign, earned, json, life} from './challenge-fixtures.mjs'
import {lateFight, illusionRounds} from './late-fixtures.mjs'
import {hallucinationChallenges} from './hallucination-challenges.mjs'
import {beginLoadoutBattle, resolveLoadoutCard, repeatLoadoutDraw, restoreLoadoutBattle} from './effects.mjs'

const story = prepare('hallucination')
const ids = hallucinationChallenges.map(g => g.id)
const clear = s => lateFight(s,illusionRounds())
const burn = {boss:1,fire:[1]}
const won = (rounds,s=story) => settle(s,lateFight(s,[...rounds,burn])).completed
const single = {keys:'a',guard:40}
const swap = {keys:'p',guard:40}
const fee = {keys:'va',guard:40,boss:88}

test('B6.2i · first clear, simultaneous awards, replay and a return for two missing goals',()=>{
 const steps=clear(story)
 assert.deepEqual(life(steps.at(-1)),[2,8,1])
 assert.equal(steps.length,15)
 assert.equal(steps[5].result.upgrade,'Dvojitá projekcia')
 checkCampaign(story,clear,ids,lateFight(story,[single,swap,burn]))
})
test('B6.2i · both copies and first-phase clock required, wrong mark preserves real hand',()=>{
 assert.deepEqual(won([single,swap,fee,{guard:40}]),ids)
 assert.deepEqual(won([single,swap,fee,{guard:40,take:1}]),ids.slice(1))
 assert.deepEqual(won([{...single,take:0},swap,fee,{guard:40}]),ids.slice(1))
 const steps=lateFight(story,[single,swap,fee,{guard:40},burn])
 const puzzle=steps[0].evidence.puzzle
 assert.equal(puzzle.second,0)
 puzzle.marked=[]
 assert.throws(()=>settle(story,steps))
})
test('B6.2i · no learned hit, learned hit repeated, no attack or new attack',()=>{
 for(const next of ['a','ap','v'])assert.deepEqual(won([single,{keys:next,guard:40}]),[])
 assert.deepEqual(won([{keys:'v'},swap]),[])
 assert.deepEqual(won([single,swap]),[ids[1]])
})
test('B6.2i · two ordinary casts, not a waived price or one paid card',()=>{
 assert.deepEqual(won([single,swap,{keys:'v'}]),[ids[1]])
 const sas=prepare('hallucination',undefined,undefined,['sas'])
 assert.deepEqual(won([single,swap,fee],sas),[ids[1]])
 const triple=prepare('hallucination',undefined,undefined,['hydra','sas','dashboard'])
 assert.deepEqual(settle(triple,clear(triple)).completed,ids)
 const forged=lateFight(story,[single,swap,fee,burn])
 forged[2].evidence.actions[0].extra=0
 assert.throws(()=>settle(story,forged))
})
test('B6.2i · loss, draw and unfinished turn never pay even after the change',()=>{
 for(const [boss,outcome] of [[4,'loss'],[3,'draw']]){
  const steps=lateFight(story,[{keys:'a',guard:30},{keys:'p',boss,guard:2,reflect:true}],{hp:{aegis:1,chronos:1,ember:1}})
  const r=settle(story,steps)
  assert.equal(r.outcome,outcome)
  assert.deepEqual(r.completed,[])
  assert.deepEqual(settle(story,steps.slice(0,1)).ledger,story.ledger)
 }
})
test('B6.2i · repeat draws exactly once, alternative order is earned and frozen',()=>{
 for(const [i,expected] of ['g','a','d'].entries()){
  const s={...earned('hallucination',[ids[i]]),hallucinationRule:hallucinationChallenges[i].rule}
  const begin=()=>beginLoadoutBattle(s,['aegis','chronos','oracle'],{hand:['Oracle-0'],pile:['v','u','g','a','d']})
  const b=resolveLoadoutCard(s,begin(),'Oracle-0',[{type:'draw',amount:1}])
  const request={campaignId:'A',battleId:s.battleId,turn:1,sequence:1,confirmed:true}
  const {step}=repeatLoadoutDraw(s,restoreLoadoutBattle(s,json(b)),request)
  assert.deepEqual(step.heroes.hand,['v',expected])
  assert.equal(repeatLoadoutDraw(s,step,request).reason,'already-used')
  assert.throws(()=>restoreLoadoutBattle({...s,hallucinationRule:undefined},b))
  s.challenges.claimed=[]
  assert.throws(begin)
 }
})
