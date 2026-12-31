import test from 'node:test'
import assert from 'node:assert/strict'
import {deckFor,prepareTeam} from './b5/rewards.mjs'
import {settleInbox,visitRules} from './b7-inbox-retry.mjs'
import {loseInbox} from './b7-inbox-retry-check.mjs'
import {inboxLog,winInbox,send,toFinalTurn} from './b7-inbox-fixture.mjs'
import {rules,prepareKitchen,replayKitchen} from './b7-kitchen.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const inbox=winInbox()
const team=['aegis','elixir','hex']
const heal={kind:'heal'}
const improve={kind:'II',cardId:'aegis-validacia'}
const record={rules,inbox,team,choice:improve}

test('B7.2g · rest treats all six, including the two casualties, without upgrading a card',()=>{
 const stop=prepareKitchen(inbox)
 assert.equal(stop.teams.length,20)
 const party=['chronos','ember','hex']
 assert.deepEqual(stop.choices(party),[heal])
 const plan=stop.preview(party,heal)
 assert.deepEqual(plan.rows.map(c=>[c.before,c.hp,c.cap]),[[16,32,32],[14,28,28],[29,29,29]])
 assert.deepEqual(plan.rest,[])
 const paid=stop.confirm(party,heal)
 assert.deepEqual(paid.plan,plan)
 assert.equal(paid.economy.health.aegis.hp,48)
 for(const h of Object.values(paid.economy.health))assert.ok(!h.down&&!h.wound)
 const prior=settleInbox(inbox).economy
 for(const t of stop.teams)assert.deepEqual(deckFor(paid.economy,t),deckFor(prior,t))
 assert.deepEqual(replayKitchen(reload({...record,team:party,choice:heal})),paid)
})

test('B7.2g · one eligible upgrade preserves HP, locks the kitchen and leaves both ordinary rewards intact',()=>{
 const stop=prepareKitchen(inbox)
 assert.deepEqual(stop.choices(team),[heal,improve,{kind:'II',cardId:'aegis-duplicity'}])
 const paid=replayKitchen(record),{economy:e,plan}=paid
 const prior=settleInbox(inbox).economy
 assert.deepEqual(plan,stop.preview(team,improve))
 assert.deepEqual(plan.rest,['chronos','ember'])
 assert.deepEqual(e.health,prior.health)
 assert.deepEqual(e.claims,prior.claims)
 assert.deepEqual(e.wins[2].kitchen,{team,choice:improve})
 assert.deepEqual(deckFor(e,team),deckFor(prior,team).map(c=>c.id===improve.cardId?{...c,tier:'II'}:c))
 const again=prepareTeam(e,{campaignNo:1,boss:3,team,type:'confirm',kitchen:heal})
 assert.equal(again.reason,'team-locked')
 assert.deepEqual(again.state,e)
 assert.deepEqual(replayKitchen(reload(record)),paid)
})

test('B7.2g · the reserve, new rescue, benched fighter and previous upgrade cannot receive II',()=>{
 const stop=prepareKitchen(inbox)
 assert.deepEqual(stop.choices(['elixir','hex','oracle']),[heal])
 for(const id of ['hex-pecat','elixir-hodnoty','chrono-posun','aegis-zaloha','aegis-sklad','missing']){
  const choice={kind:'II',cardId:id}
  assert.throws(()=>stop.preview(team,choice))
  assert.throws(()=>stop.confirm(team,choice))
 }
 for(const ids of [['aegis','chronos','hex'],['aegis','ember','elixir']]){
  assert.deepEqual(stop.choices(ids),[heal])
  assert.throws(()=>stop.confirm(ids,improve))
 }
})

test('B7.2g · previews, returned team lists and alternative decisions are isolated',()=>{
 const before=reload(record)
 const stop=prepareKitchen(inbox)
 const preview=stop.preview(team,heal)
 preview.healed.aegis.hp=0
 stop.teams[0].pop()
 stop.choices(team)[1].cardId='broken'
 const paid=stop.confirm(team,improve)
 paid.economy.health.aegis.hp=1
 paid.route.shift()
 assert.deepEqual(stop.confirm(team,improve),replayKitchen(record))
 assert.deepEqual(record,before)
 assert.equal(stop.confirm(team,improve).economy.health.aegis.hp,25)
 assert.equal(stop.confirm(team,heal).economy.health.aegis.hp,48)
})

test('B7.2g · no kitchen before the last victory, including menu visits and a simultaneous knockout',()=>{
 const start=inboxLog('Elixir',visitRules),lost=loseInbox(start)
 const paused=send(lost,'menu'),retry=send(send(paused,'resume'),'retry')
 const draw=send(retry,'play',{from:0,moves:[...toFinalTurn,['!0'],['end']]})
 for(const log of [start,lost,paused,retry,draw])assert.throws(()=>prepareKitchen(log))
 assert.deepEqual(replayKitchen({...record,inbox:winInbox(draw)}),replayKitchen(record))
})

test('B7.2g · reject a substituted ledger, illegal team, mixed reward or modified rules',()=>{
 for(const patch of [{economy:{}},{orders:[]},{points:1},{rules:'B7.2f'},{choice:null},{choice:[heal,improve]},
  {choice:{...heal,cardId:improve.cardId}},{choice:{...improve,kind:'III'}},
  {team:['aegis','aegis','hex']},{team:['aegis','volt','elixir']},{team:[...team,'oracle']}])
  assert.throws(()=>replayKitchen(reload({...record,...patch})))
})
