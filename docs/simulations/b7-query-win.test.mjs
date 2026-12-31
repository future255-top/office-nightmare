import test from 'node:test'
import assert from 'node:assert/strict'
import {queryLog,play,finish,append} from './b7-query-log.mjs'
import {surrender} from './b7-query-retry-check.mjs'
import {settleQuery as settle,replayQueryAttempts as read} from './b7-query-retry.mjs'
import {rewardOptions} from './b5/rewards.mjs'
import {byId} from './b2-cards.mjs'

const start=queryLog(),won=finish(start,'win')
const reload=x=>JSON.parse(JSON.stringify(x))
test('B7.4f · only Aegis survives, Chronos leaves the bench wounded and Volt arrives at full HP',()=>{
 const pending=read(won),paid=settle(won)
 assert.equal(pending.economy.wins.length,4)
 assert.deepEqual(paid.recovery.map(h=>[h.id,h.before,h.hp,h.cap]),[
  ['aegis',1,25,48],['ember',0,14,21],['aurora',0,17,26]])
 assert.deepEqual(paid.economy.health.chronos,{hp:16,wound:true,down:false})
 assert.deepEqual(paid.economy.health.volt,{hp:30,wound:false,down:false})
 assert.equal(paid.rescued,'volt')
 assert.deepEqual(paid.economy.wins.slice(0,4),pending.economy.wins)
 assert.equal(paid.economy.wins[4].offers,1)
 assert.deepEqual(paid.economy.claims,pending.economy.claims)
 assert.deepEqual(settle(reload(won)),paid)
})

test('B7.4f · previous bench and fifth rescue may join but only Aegis earns an upgrade',()=>{
 const {economy}=settle(won)
 const {options}=rewardOptions(economy,['chronos','volt','aegis'])
 assert.ok(options.length)
 assert.ok(options.every(({order})=>byId.get(order.cardId).heroId==='aegis'))
 assert.deepEqual(rewardOptions(economy,['oracle','volt','hex']).options,[])
})

test('B7.4f · loss without a fourth claim, revised reward, draw and victory settle once',()=>{
 const alt=queryLog({...start.entry,team:['oracle','hex','aurora'],reward:null})
 const lost=play(alt,surrender(read(alt).attempts[0].initial))
 const back=append(append(append(lost,'challenges'),'select',{boss:4}),'resume')
 const {team,reward}=start.entry
 const revised=append(back,'revise',{team,reward})
 const complete=finish(finish(revised,'draw'),'win')
 assert.deepEqual(read(complete).attempts.map(t=>t.final.outcome),['loss','draw','win'])
 assert.deepEqual(settle(reload(complete)),settle(won))
})

test('B7.4f · cannot settle a pause, a fabricated win or the same event twice',()=>{
 const lost=finish(start,'loss')
 for(const record of [start,lost,append(lost,'menu'),append(lost,'retry'),finish(start,'draw'),
  read(won),settle(won),{...won,events:won.events.concat(won.events)}])
  assert.throws(()=>settle(record))
 for(const extra of [{life:[48,28,34]},{rescued:'nox'},{outcome:'win'},{economy:{}},{team:[]}]){
  assert.throws(()=>settle({...won,...extra}))
  assert.throws(()=>settle({...won,events:[{...won.events[0],...extra}]}))
 }
})
