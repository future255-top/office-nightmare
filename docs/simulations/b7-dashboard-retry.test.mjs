import test from 'node:test'
import assert from 'node:assert/strict'
import {dashboardLog,append,play,finish} from './b7-dashboard-log.mjs'
import {surrender} from './b7-dashboard-retry-check.mjs'
import {dashboardChoicesAfterLoss as choices,previewDashboardChange as preview,replayDashboardAttempts as read} from './b7-dashboard-retry.mjs'
import {dashboardIntent} from './b7-dashboard.mjs'
import {toTurn11,endings} from './b7-dashboard-fixture.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const log=dashboardLog(),base=read(log),lost=finish(log,'loss')
const last=x=>read(x).attempts.at(-1).final
const defeat=x=>play(x,surrender(last(x)))
const heal={kind:'heal'},team=['aegis','elixir','oracle']
const ii=cardId=>({kind:'II',cardId})
const revise=(x,team,choice)=>append(x,'revise',{team,choice})

test('B7.3e · draw repeats immediately, loss waits and retry restores both crystals and every card',()=>{
 const draw=finish(log,'draw')
 assert.deepEqual(last(draw),last(log))
 assert.equal(read(draw).ticket.attempt,2)
 const next=finish(draw,'loss')
 assert.deepEqual([read(next).phase,read(next).ticket.attempt],['lost',2])
 const retried=read(reload(append(next,'retry')))
 assert.deepEqual(retried.attempts.map(a=>a.final.outcome),['draw','loss','active'])
 assert.deepEqual(retried.attempts[2].initial,base.attempts[0].initial)
 assert.deepEqual(retried.economy,base.economy)
 assert.equal(retried.ticket.attempt,3)
})

test('B7.3e · only completed bosses appear, visits never start or pay for another battle',()=>{
 const list=append(lost,'challenges')
 assert.deepEqual(read(list).pause.bosses,[1,2,3])
 for(const boss of [1,2,3]){
  const selected=append(list,'select',{boss})
  assert.deepEqual(read(selected).pause.challenge,{boss,campaignNo:base.ticket.campaignNo})
  const back=append(append(selected,'menu'),'resume')
  assert.deepEqual(last(back),last(lost))
  assert.equal(read(back).ticket.attempt,1)
  assert.deepEqual(last(append(back,'retry')),last(log))
  assert.throws(()=>read(append(back,'retry',{ticket:read(lost).ticket})),/stale-attempt/)
  assert.throws(()=>read(append(selected,'retry')),/wrong-phase/)
 }
 for(const boss of [4,5,'1',0])assert.throws(()=>read(append(list,'select',{boss})),/unavailable-boss/)
})

test('B7.3e · rest stays locked across a new party, preview, reverse revision and reload',()=>{
 const back=append(append(lost,'menu'),'resume')
 assert.deepEqual(choices(back,read(back).ticket,team),[heal])
 const changed=revise(back,team,heal),snapshot=reload(changed)
 const proposed=preview(back,changed.events.at(-1))
 assert.deepEqual(proposed,last(changed))
 assert.deepEqual(changed,snapshot)
 assert.deepEqual(proposed.heroes.team.map(h=>h.id),team)
 assert.deepEqual(dashboardIntent(proposed).target,[0])
 const restored=revise(defeat(changed),log.entry.kitchen.team,heal)
 assert.deepEqual(last(restored),last(log))
 assert.deepEqual(read(restored).economy,base.economy)
 assert.throws(()=>read(revise(back,team,ii('aegis-validacia'))),/kitchen-locked/)
 assert.throws(()=>read(revise(back,['aegis','nox','oracle'],heal)))
})

test('B7.3e · replacing a kitchen upgrade removes the old tier and never grants rest',()=>{
 const entry=reload(log.entry)
 const a=ii('aegis-validacia'),b=ii('aegis-duplicity')
 Object.assign(entry.kitchen,{team,choice:a})
 const original=dashboardLog(entry),down=defeat(original)
 assert.deepEqual(choices(down,read(down).ticket,team),[a,b])
 assert.throws(()=>read(revise(down,team,heal)),/kitchen-locked/)
 const revised=revise(down,team,b)
 assert.deepEqual(last(revised).deck.filter(c=>['v','d'].includes(c.key)).map(c=>c.tier),['I','II'])
 assert.deepEqual(read(revised).economy.health,read(original).economy.health)
 assert.deepEqual(last(revise(defeat(revised),team,a)),last(original))
})

test('B7.3e · split events reload in phase two, old attempts and injected results are refused',()=>{
 const retry=append(lost,'retry')
 const partial=play(retry,toTurn11)
 assert.equal(dashboardIntent(last(partial)).phase,2)
 const done=play(reload(partial),endings.win)
 assert.equal(read(done).phase,'victory-pending')
 assert.equal(read(done).ticket,null)
 assert.equal(read(done).economy.wins.length,3)
 for(const x of [append(partial,'play',{from:0,moves:endings.win}),
  append(partial,'play',{from:toTurn11.length,moves:endings.win,ticket:base.ticket}),
  append(done,'retry'),append(lost,'retry',{choice:heal}),append(lost,'retry',{hp:48}),
  append(log,'win'),append(log,'loss'),append(log,'draw'),append(log,'challenges'),
  play(lost,[['end']]),play(log,[]),{...done,economy:{}},{...done,rules:'other'}])
  assert.throws(()=>read(x))
})
