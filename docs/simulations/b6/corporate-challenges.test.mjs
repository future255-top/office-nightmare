import test from 'node:test'
import assert from 'node:assert/strict'
import * as final from '../b4/corporate.mjs'
import {prepare, settle, checkCampaign, earned, json, life,party,battle} from './challenge-fixtures.mjs'
import {lateFight,finalRounds} from './late-fixtures.mjs'
import {corporateChallenges} from './corporate-challenges.mjs'
import {resolveLoadoutCorrectionTurn,restoreLoadoutBattle} from './effects.mjs'
import {bossIds} from './fragments.mjs'

const s=prepare('corporate'), ids=corporateChallenges.map(g=>g.id)
const clear=setup=>lateFight(setup,finalRounds())
const burn={boss:1,fire:[1]}, hold={guard:40}, sign={...hold,keys:'a'}
const win=rounds=>settle(s,lateFight(s,[...rounds,burn])).completed

test('B6.2j · first clear and replay end at ten, return for missing goals',()=>{
 const steps=clear(s)
 assert.deepEqual(life(steps.at(-1)),[25,19,9])
 assert.equal(steps.length,12)
 checkCampaign(s,clear,ids,lateFight(s,[sign,hold,burn]))
 const end=settle(s,steps)
 assert.deepEqual(end.ledger.owned,bossIds)
 assert.equal(bossIds[end.ledger.owned.length],undefined)
 for(const boss of bossIds)assert.equal(prepare(boss,end.ledger,end.challenges,['corporate']).encounter.mode,'challenge')
})
test('B6.2j · redirect first hit keeps signer, second must reach signer',()=>{
 assert.deepEqual(win([{...sign,keys:'Aa'},hold]),[ids[0]])
 for(const rounds of [[sign,{...hold,keys:'A'}],[hold,hold],[sign,{...hold,energy:0}]])
   assert.deepEqual(win(rounds),[])
 const steps=lateFight(s,[sign,hold,burn])
 steps[0].evidence.lastActor=0
 assert.throws(()=>settle(s,steps))
})
test('B6.2j · protocol threshold counts burn, lethal burn cancels action',()=>{
 for(const [tick,ok] of [[2,false],[3,true],[177,false]])
   assert.deepEqual(win([hold,hold,{boss:178,fire:[tick]}]),ok?[ids[1]]:[])
})
test('B6.2j · crossing by reflection resets record, confirmed door needs a real block',()=>{
 const cross={...sign,boss:97,reflect:true}
 for(const cover of [0,'team']){
  const steps=lateFight(s,[cross,{cover,guard:1},burn])
  assert.equal(steps[0].result.scene,'Druhé dvere')
  assert.deepEqual(settle(s,steps).completed,[ids[2]])
  assert.deepEqual(win([cross,{cover,guard:0}]),[])
  assert.deepEqual(win([cross,{cover,...burn}]),[])
 }
 assert.deepEqual(win([cross,{cover:2,keys:'A',guard:[5,0,0]}]),[ids[2]])
})
test('B6.2j · death in a team block, draw, defeat and early exit',()=>{
 const cross={...hold,boss:96}
 assert.deepEqual(settle(s,lateFight(s,[cross,{guard:1},burn],{hp:{ember:1}})).completed,[])
 for(const [boss,outcome] of [[4,'loss'],[3,'draw']]){
  const steps=lateFight(s,[cross,{boss,guard:2,reflect:true}],{hp:Object.fromEntries(party.map(h=>[h,1]))})
  const result=settle(s,steps)
  assert.equal(result.outcome,outcome)
  assert.deepEqual(result.completed,[])
  assert.equal(settle(s,steps.slice(0,1)).outcome,'active')
 }
})
test('B6.2j · fifth point only under claimed condition, conserved and once',()=>{
 for(const {id,rule} of corporateChallenges){
  const plan={...earned('corporate',[id]),corporateRule:rule}
  const b=battle(plan,final,{hp:{ember:14}}).current
  const [a,,e]=b.heroes.team
  a.shield=8
  const req={campaignId:'A',battleId:plan.battleId,turn:1,from:'aegis',to:'ember',amount:5,confirmed:true}
  const attempt=x=>resolveLoadoutCorrectionTurn(plan,x,final,x.opening,{...req,turn:x.heroes.turn})
  const {step}=attempt(restoreLoadoutBattle(plan,json(b)))
  assert.equal(step.result.blocked[0],3)
  assert.equal(attempt(step).reason,'already-used')
  if(rule==='reserve')a.shield=7
  if(rule==='bare')e.shield=1
  if(rule==='wounded')e.hp++
  assert.equal(attempt(b).reason,'condition-unmet')
  assert.throws(()=>restoreLoadoutBattle({...plan,corporateRule:undefined},b))
  plan.challenges.claimed=[]
  assert.throws(()=>battle(plan,final))
 }
})
