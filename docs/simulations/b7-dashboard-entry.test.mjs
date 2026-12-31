import test from 'node:test'
import assert from 'node:assert/strict'
import {resolveBossTurn} from './b3-abilities.mjs'
import * as model from './b4/dashboard.mjs'
import {stepAttempt} from './b5/retry.mjs'
import {inboxLog,winInbox,send} from './b7-inbox-fixture.mjs'
import {loseInbox} from './b7-inbox-retry-check.mjs'
import {rules as kitchenRules} from './b7-kitchen.mjs'
import {dealModel} from './b7-model-entry.mjs'
import {rules,prepareDashboard,startDashboard,dashboardOpening} from './b7-dashboard-entry.mjs'
import {extraWin} from './b7-dashboard-entry-check.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const team=['aegis','elixir','hex']
const heal={kind:'heal'}
const card={kind:'II',cardId:'aegis-duplicity'}
const input=(choice=heal,inbox=winInbox())=>({rules,kitchen:{rules:kitchenRules,inbox,team,choice}})
const hp=heroes=>heroes.team.map(h=>h.hp)

test('B7.3a · rest changes the first target, never the positions of the nine cards',()=>{
 const stop=prepareDashboard(winInbox())
 const rested=stop.start(team,heal),upgraded=stop.start(team,card)
 for(const [entry,choice,life,target] of [[rested,heal,[48,34,29],0],[upgraded,card,[25,34,29],1]]){
  assert.deepEqual(entry.plan,stop.preview(team,choice))
  const {first:{heroes,opening,rng},announcement,ticket}=entry
  assert.deepEqual([ticket.seed,ticket.boss,ticket.attempt,rng],[47,4,1,3558666912])
  assert.deepEqual(hp(heroes),life)
  assert.deepEqual([heroes.hand,heroes.pile],[['Hex-0','Hex-1','l','t','d'],['x','Hex-2','g','v']])
  assert.equal(entry.deck.find(c=>c.key==='d').tier,choice===heal?'I':'II')
  assert.equal(entry.deck.find(c=>c.key==='g').tier,'II')
  assert.deepEqual(announcement.target,[target])
  assert.deepEqual([heroes.boss,heroes.ward,opening.crystals],[150,4,{filter:8,dax:8}])
  const next=resolveBossTurn(heroes,model,opening)
  assert.deepEqual(next.result.strike,announcement)
  assert.deepEqual(hp(next.heroes),life.with(target,life[target]-20))
  assert.deepEqual(model.intent(next.opening).forces,[10,10,10])
 }
 assert.notDeepEqual(rested.ticket,upgraded.ticket)
 assert.equal(stepAttempt(rested.attempt,{type:'loss',ticket:upgraded.ticket}).reason,'stale-attempt')
})

test('B7.3a · an old wound, a swap from Hydra and a kitchen upgrade all survive the fourth deal',()=>{
 const inbox=extraWin([1028,'Elixir',3,'*g'],['aegis','ember','elixir'],{kind:'II',key:'v'},1)
 const ids=['chronos','aegis','oracle']
 const result=prepareDashboard(inbox).start(ids,{kind:'II',cardId:'aegis-sklad'})
 assert.deepEqual(result.first.heroes.team.map(h=>[h.id,h.hp,h.max]),
  [['chronos',16,24],['aegis',33,48],['oracle',30,30]])
 assert.deepEqual(result.deck.find(c=>c.slot==='g'),{slot:'g',id:'aegis-sklad',tier:'II',key:'A'})
 assert.deepEqual(result.first.heroes.hand,['u','A','Oracle-1','Oracle-2','Oracle-0'])
 assert.deepEqual(result.attempt.entry.board.hand,['u','g','Oracle-1','Oracle-2','Oracle-0'])
 assert.deepEqual(result.announcement.target,[1])
 assert.equal(result.first.rng,3652763179)
})

test('B7.3a · two crystals protect the boss, breaking Filter changes the forecast without damaging the saved opening',()=>{
 const entry=startDashboard(input()),saved=reload(entry)
 const {opening}=entry.first
 const boss=model.applyHit(opening,{target:'boss',amount:6}).after
 assert.deepEqual([boss.ward,boss.boss],[0,148])
 const hit=model.applyHit(opening,{target:'filter',amount:11})
 assert.deepEqual([hit.lost,hit.excess,hit.after.ward,hit.after.boss],[8,3,2,150])
 const revised=model.intent(hit.after)
 assert.deepEqual([revised.force,revised.playerTargets],[14,['boss','dax']])
 const broken=model.applyHit(hit.after,{target:'dax',amount:8}).after
 assert.deepEqual([broken.ward,model.intent(broken).playerTargets],[0,['boss']])
 assert.deepEqual(entry,saved)
})

test('B7.3a · retrying Inbox never rerolls the next deal, even after mutating a returned preview',()=>{
 const retried=winInbox(send(loseInbox(inboxLog()),'retry'))
 const record=input(card,retried),saved=reload(record)
 const fresh=startDashboard(input(card)),fromRetry=startDashboard(record)
 assert.deepEqual(fromRetry,fresh)
 fromRetry.first.opening.crystals.filter=0
 fromRetry.first.heroes.hand.pop()
 fromRetry.announcement.target.pop()
 fromRetry.deck[0].tier='III'
 assert.deepEqual(record,saved)
 assert.deepEqual(startDashboard(reload(record)),fresh)
 assert.deepEqual(dashboardOpening(fromRetry.attempt.entry).first,fresh.first)
})

test('B7.3a · B5 reopens only a valid Dashboard attempt, restoring both crystals and the same hand',()=>{
 const entry=startDashboard(input(card))
 const lost=stepAttempt(reload(entry.attempt),{type:'loss',ticket:entry.ticket})
 const next=stepAttempt(reload(lost.state),{type:'retry',ticket:lost.result.ticket})
 assert.deepEqual(next.state.economy,entry.attempt.economy)
 assert.deepEqual(dashboardOpening(next.result).first,entry.first)
 assert.deepEqual(dashboardOpening(next.result).announcement,entry.announcement)
 assert.equal(next.result.ticket.attempt,2)
 const e=entry.attempt.economy
 for(const n of [3,5,0,Infinity])assert.throws(()=>dealModel(e,n,150))
 assert.throws(()=>dashboardOpening({...next.result,battle:{boss:3}}))
})

test('B7.3a · the opening is derived from the decision log, never from supplied crystals, HP or a second choice',()=>{
 const record=input()
 for(const extra of [{rng:1},{crystals:{}},{health:{}},{ticket:1},{deck:[]},{ward:99}]){
  assert.throws(()=>startDashboard({...record,...extra}))
  assert.throws(()=>startDashboard({...record,kitchen:{...record.kitchen,...extra}}))
 }
 for(const change of [{choice:[heal,card]},{team:['aegis','nox','elixir']},{inbox:inboxLog()},
  {choice:{kind:'II',cardId:'hex-pecat'}},{rules:'other'}])
  assert.throws(()=>startDashboard({...record,kitchen:{...record.kitchen,...change}}))
 assert.throws(()=>startDashboard({...record,rules:kitchenRules}))
})
