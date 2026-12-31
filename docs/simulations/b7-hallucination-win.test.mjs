import test from 'node:test'
import assert from 'node:assert/strict'
import {hallucinationLog,finish,append} from './b7-hallucination-log.mjs'
import {settleHallucination,replayHallucinationAttempts} from './b7-hallucination-retry.mjs'
import {kitchenStop} from './b7-model-kitchen.mjs'
const reload=x=>JSON.parse(JSON.stringify(x))
const log=hallucinationLog(),won=finish(log,'win'),paid=settleHallucination(won)
test('B7.8f · ninth victory preserves ten heroes, prior injuries and both kitchens',()=>{
 const pending=replayHallucinationAttempts(won)
 assert.equal(pending.phase,'victory-pending')
 assert.equal(pending.economy.wins.length,8)
 const {economy:e,recovery,route,rescued}=paid
 assert.equal(rescued,undefined)
 assert.equal(route.length,7)
 assert.deepEqual(recovery.map(t=>[t.id,t.before,t.hp,t.cap]),[
  ['aegis',7,28,48],['nexus',0,16,24],['chronos',0,16,24]])
 assert.deepEqual(e.health.aurora,{hp:17,wound:true,down:false})
 assert.deepEqual(e.wins.slice(0,8),pending.economy.wins)
 assert.deepEqual(e.claims,pending.economy.claims)
 assert.equal(Object.keys(e.health).length,10)
 assert.deepEqual(settleHallucination(reload(won)),paid)
})
test('B7.8f · victory opens the third kitchen without a normal reward',()=>{
 const e=paid.economy
 const w=e.wins.at(-1)
 assert.deepEqual([w.boss,w.kind,w.offers,w.points,w.kitchen],[9,'kitchen',0,0,undefined])
 assert.deepEqual(e.wins.filter(w=>w.kitchen).map(w=>w.boss),[3,6])
 assert.equal(kitchenStop(paid,9).teams.length,120)
 assert.equal(e.health.chronos.down,true)
 assert.equal(e.health.ember.down,false)
 assert.equal(e.health.ember.wound,true)
 assert.throws(()=>kitchenStop(paid,6))
})
test('B7.8f · loss, draw, repeated event or forged rescue never pays',()=>{
 for(const bad of [log,finish(log,'loss'),finish(log,'draw'),append(won,'retry'),{...won,rescued:'nox'}])
  assert.throws(()=>settleHallucination(bad))
 for(const start of [append(finish(log,'loss'),'retry'),finish(log,'draw')])
  assert.deepEqual(settleHallucination(finish(start,'win')),paid)
})
