import test from 'node:test'
import assert from 'node:assert/strict'
import {auditorLog,finish,append} from './b7-auditor-log.mjs'
import {settleAuditor,replayAuditorAttempts} from './b7-auditor-retry.mjs'
import {prepareChoiceEntry} from './b7-choice-entry.mjs'
import {kitchenStop} from './b7-model-kitchen.mjs'
import {applyBattle} from './b5/rewards.mjs'
import {hallucination} from './b4/hallucination.mjs'
import {unlockedFor} from './b1-routes.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const log=auditorLog(),won=finish(log,'win'),paid=settleAuditor(won)
const prepare=()=>prepareChoiceEntry(paid,8,hallucination.maxHp,()=>({}))
test('B7.7f · eighth victory preserves ten heroes, prior injuries and both kitchens',()=>{
 const pending=replayAuditorAttempts(won)
 assert.equal(pending.phase,'victory-pending')
 assert.equal(pending.economy.wins.length,7)
 const {economy:e,recovery,route,rescued}=paid
 assert.equal(rescued,undefined)
 assert.equal(route.length,7)
 assert.throws(()=>unlockedFor(route,8))
 assert.deepEqual(recovery.map(t=>[t.id,t.before,t.hp,t.cap]),[
  ['aegis',1,25,48],['elixir',0,17,26],['ember',0,14,21]])
 assert.deepEqual(e.health.aurora,{hp:17,wound:true,down:false})
 assert.deepEqual(e.wins.slice(0,7),pending.economy.wins)
 assert.deepEqual(e.claims,pending.economy.claims)
 assert.equal(Object.keys(e.health).length,10)
 assert.deepEqual(settleAuditor(reload(won)),paid)
})
test('B7.7f · reward number eight survives the rescue limit, only Aegis may claim it',()=>{
 const stop=prepare(),team=['aegis','nexus','nox']
 assert.equal(stop.teams.length,56)
 const rewards=stop.rewards(team)
 assert.ok(rewards.length)
 for(const reward of rewards){
  const next=stop.start(team,reward)
  assert.equal(next.ticket.boss,9)
  assert.equal(next.attempt.economy.claims.at(-1).after,8)
  assert.deepEqual(next.plan,stop.preview(team,reward))
 }
 assert.throws(()=>stop.start(team,{kind:'II',key:'Nox-0'}))
 assert.throws(()=>stop.start(team,null))
 assert.throws(()=>stop.start(['aegis','ember','nox'],null))
 assert.equal(stop.start(['oracle','nexus','nox'],null).ticket.boss,9)
})
test('B7.7f · synthetic ninth result verifies the last kitchen without an eighth rescue',()=>{
 const team=['chronos','hex','nox']
 const {attempt,ticket}=prepare().start(team,null)
 const {state:economy,result}=applyBattle(attempt.economy,{type:'confirm',outcome:'win',
  participants:team,campaignNo:ticket.campaignNo,boss:9,seed:ticket.seed},{life:[1,1,1]})
 assert.equal(result.kind,'kitchen')
 const stop=kitchenStop({economy,route:paid.route},9)
 assert.equal(stop.teams.length,120)
 assert.equal(stop.confirm(team,{kind:'heal'}).economy.entry.boss,9)
})
test('B7.7f · loss, draw, repeated event or forged rescue never pays',()=>{
 for(const bad of [log,finish(log,'loss'),finish(log,'draw'),append(won,'retry'),{...won,rescued:'nox'}])
  assert.throws(()=>settleAuditor(bad))
 for(const start of [append(finish(log,'loss'),'retry'),finish(log,'draw')])
  assert.deepEqual(settleAuditor(finish(start,'win')),paid)
})
