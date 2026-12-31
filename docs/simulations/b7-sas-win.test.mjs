import test from 'node:test'
import assert from 'node:assert/strict'
import {sasLog,play,finish,append} from './b7-sas-log.mjs'
import {surrender} from './b7-sas-retry-check.mjs'
import {settleSas as settle,replaySasAttempts as read} from './b7-sas-retry.mjs'
import {kitchenOptions,rewardOptions} from './b5/rewards.mjs'

const start=sasLog(),won=finish(start,'win')
const reload=x=>JSON.parse(JSON.stringify(x))

test('B7.5f · Aegis wins at 1 HP, two recover on the bench, Nexus joins at full health',()=>{
 const pending=read(won),paid=settle(won)
 assert.equal(pending.economy.wins.length,5)
 assert.deepEqual(paid.recovery.map(h=>[h.id,h.before,h.hp,h.cap]),[
  ['oracle',0,15,23],['elixir',0,17,26],['aegis',1,25,48]])
 assert.deepEqual(paid.economy.health.ember,{hp:14,wound:true,down:false})
 assert.deepEqual(paid.economy.health.elixir,{hp:17,wound:true,down:true})
 assert.deepEqual(paid.economy.health.nexus,{hp:32,wound:false,down:false})
 assert.equal(paid.rescued,'nexus')
 assert.equal(Object.keys(paid.economy.health).length,9)
 assert.deepEqual(paid.economy.wins.slice(0,5),pending.economy.wins)
 assert.deepEqual(paid.economy.claims,pending.economy.claims)
 assert.deepEqual(settle(reload(won)),paid)
})

test('B7.5f · sixth win opens the kitchen without issuing an ordinary reward or points',()=>{
 const {economy}=settle(won)
 const {kind,offers,points,participants}=economy.wins[5]
 assert.deepEqual([kind,offers,points,participants],['kitchen',0,0,start.entry.team])
 const team=['chronos','nexus','aegis']
 assert.equal(rewardOptions(economy,team).reason,'kitchen')
 assert.deepEqual(kitchenOptions(economy,team),[{kind:'heal'},{kind:'II',cardId:'aegis-validacia'}])
 assert.deepEqual(kitchenOptions(economy,start.entry.team),[{kind:'heal'}])
})

test('B7.5f · after a full roster change and draw, only the last winning attempt counts',()=>{
 const alt=sasLog({...start.entry,team:['chronos','hex','volt'],reward:null})
 const lost=play(alt,surrender(read(alt).attempts[0].initial))
 const back=append(append(append(lost,'challenges'),'select',{boss:5}),'resume')
 const {team,reward}=start.entry
 const revised=append(back,'revise',{team,reward})
 const complete=finish(finish(revised,'draw'),'win')
 assert.deepEqual(read(complete).attempts.map(t=>t.final.outcome),['loss','draw','win'])
 assert.deepEqual(settle(reload(complete)),settle(won))
})

test('B7.5f · no reward for a loss, retry, pause, draw or forged win',()=>{
 const lost=finish(start,'loss')
 for(const record of [start,lost,append(lost,'menu'),append(lost,'retry'),finish(start,'draw'),
  read(won),settle(won),{...won,events:won.events.concat(won.events)}])
  assert.throws(()=>settle(record))
 for(const extra of [{life:[30,34,48]},{rescued:'nox'},{outcome:'win'},{economy:{}},{team:[]},{kitchen:{kind:'heal'}}]){
  assert.throws(()=>settle({...won,...extra}))
  assert.throws(()=>settle({...won,events:[{...won.events[0],...extra}]}))
 }
})
