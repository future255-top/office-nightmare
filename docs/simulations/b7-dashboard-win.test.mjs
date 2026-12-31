import test from 'node:test'
import assert from 'node:assert/strict'
import {dashboardLog,append,play,finish} from './b7-dashboard-log.mjs'
import {toTurn11} from './b7-dashboard-fixture.mjs'
import {inboxLog,winInbox} from './b7-inbox-fixture.mjs'
import {replayDashboardAttempts as read,settleDashboard as settle} from './b7-dashboard-retry.mjs'
import {surrender} from './b7-dashboard-retry-check.mjs'
import {rewardOptions} from './b5/rewards.mjs'
import {byId} from './b2-cards.mjs'

const start=dashboardLog(),won=finish(start,'win')
const reload=x=>JSON.parse(JSON.stringify(x))

test('B7.3f · fire win heals from final HP, adds one rescue and opens just one choice',()=>{
 const pending=read(won),paid=settle(won)
 assert.equal(pending.economy.wins.length,3)
 assert.deepEqual(paid.recovery.map(h=>[h.id,h.before,h.hp,h.cap]),[
  ['aegis',3,26,48],['chronos',0,16,24],['ember',5,17,28]])
 assert.deepEqual(paid.economy.health.chronos,{hp:16,wound:true,down:true})
 assert.deepEqual(paid.economy.health.aurora,{hp:34,wound:false,down:false})
 assert.deepEqual(paid.economy.wins.slice(0,3),pending.economy.wins)
 assert.equal(paid.economy.wins[3].offers,1)
 assert.deepEqual(paid.economy.claims,pending.economy.claims)
 assert.deepEqual(settle(reload(won)),paid)
 assert.throws(()=>settle(paid))
})

test('B7.3f · the revised winning lineup owns the settlement after a loss, challenge and draw',()=>{
 const other=reload(start)
 other.entry.kitchen.team=['oracle','elixir','hex']
 const lost=play(other,surrender(read(other).attempts[0].initial))
 const visit=append(append(append(lost,'challenges'),'select',{boss:3}),'resume')
 const revised=append(visit,'revise',{team:start.entry.kitchen.team,choice:{kind:'heal'}})
 const done=finish(finish(revised,'draw'),'win')
 assert.deepEqual(read(done).attempts.map(a=>a.final.outcome),['loss','draw','win'])
 assert.deepEqual(settle(reload(done)),settle(won))
})

test('B7.3f · all seven routes, fourth rescue cannot receive a reward earned before arrival',()=>{
 for(const first of ['Elixir','Oracle','Hex','Aurora','Volt','Nexus','Nox']){
  const log=reload(start)
  log.entry.kitchen.inbox=winInbox(inboxLog(first))
  const {economy,rescued}=settle(finish(log,'win'))
  assert.equal(rescued,['Elixir','Oracle','Hex'].includes(first)?'aurora':'hex')
  assert.equal(Object.keys(economy.health).length,7)
  const {options}=rewardOptions(economy,['aegis','ember',rescued])
  assert.ok(options.length)
  for(const {order} of options)assert.ok(['aegis','ember'].includes(byId.get(order.cardId).heroId))
 }
})

test('B7.3f · settlement rejects stale events, fabricated outcomes, pending and paused fights',()=>{
 const lost=finish(start,'loss')
 for(const record of [start,lost,append(lost,'menu'),append(lost,'retry'),play(start,toTurn11),
  finish(start,'draw'),read(won),{...won,events:won.events.concat(won.events)}])
  assert.throws(()=>settle(record))
 for(const extra of [{life:[48,32,28]},{rescued:'nox'},{outcome:'win'},{economy:{}},{team:[]}]){
  assert.throws(()=>settle({...won,...extra}))
  assert.throws(()=>settle({...won,events:[{...won.events[0],...extra}]}))
 }
})
