import test from 'node:test'
import assert from 'node:assert/strict'
import {keeperLog} from './b7-inbox-entry-check.mjs'
import {rules as entryRules} from './b7-inbox-entry.mjs'
import {inboxIntent} from './b7-inbox.mjs'
import {rules,visitRules,replayInboxAttempts,inboxRewardsAfterLoss,previewInboxChange} from './b7-inbox-retry.mjs'
import {loseInbox} from './b7-inbox-retry-check.mjs'

const reload=data=>JSON.parse(JSON.stringify(data))
const read=log=>replayInboxAttempts(reload(log))
const team=['aegis','ember','oracle']
const reserves=['ember','elixir','oracle']
const reward={kind:'NEW',replace:'l',key:'E'}
const start={rules:visitRules,events:[],entry:{rules:entryRules,
 keeper:keeperLog(1028,'Elixir',3,'*g'),team,reward:{kind:'II',key:'A'}}}
const lost=loseInbox(start)
const append=(log,event)=>({...log,events:[...log.events,event]})
const send=(log,type,fields={})=>append(log,{type,ticket:read(log).ticket,...fields})
const revise=log=>({type:'revise',ticket:read(log).ticket,team:reserves,reward})

test('B7.2e1 · menu and both challenge views restore the same lost fight and paid entry',()=>{
 const before=read(lost)
 const menu=send(lost,'menu'),list=send(send(menu,'resume'),'challenges')
 assert.deepEqual(read(list).pause.bosses,[1,2])
 for(const boss of [1,2]){
  const select=send(list,'select',{boss})
  assert.deepEqual(read(select).pause.challenge,{campaignNo:1,boss})
  for(const away of [menu,list,select,send(select,'menu')]){
   const back=send(away,'resume'),resumed=read(back)
   assert.equal(resumed.phase,'lost')
   assert.equal(resumed.ticket.attempt,1)
   assert.deepEqual(resumed.attempts,before.attempts)
   assert.deepEqual(resumed.economy,before.economy)
   assert.deepEqual(read(send(back,'retry')),read(send(lost,'retry')))
  }
 }
})

test('B7.2e1 · a change after resume retargets the first strike, without healing or losing an earlier swap',()=>{
 const list=send(lost,'challenges'),selected=send(list,'select',{boss:2})
 const back=send(selected,'resume'),decision=revise(back)
 assert.deepEqual(inboxRewardsAfterLoss(back,decision.ticket,reserves),
  inboxRewardsAfterLoss(lost,read(lost).ticket,reserves))
 const seen=previewInboxChange(back,decision)
 assert.deepEqual(seen.heroes.team.map(h=>[h.id,h.hp,h.max]),
  [['ember',14,21],['elixir',22,34],['oracle',30,30]])
 assert.deepEqual(inboxIntent(read(start).attempts[0].initial).target,[0])
 assert.deepEqual(inboxIntent(seen).target,[2])
 assert.deepEqual(seen.heroes.hand,['h','Oracle-2','E','t','Oracle-1'])
 const changed=append(back,decision),next=read(changed)
 assert.deepEqual(next,read(append(lost,revise(lost))))
 assert.deepEqual(next.attempts[1].initial,seen)
 assert.deepEqual(next.economy.claims[0],read(start).economy.claims[0])
 assert.deepEqual(next.economy.health,read(start).economy.health)
 assert.equal(next.economy.claims.length,2)
 const played=read(send(changed,'play',{from:0,moves:[['end']]}))
 assert.deepEqual(played.attempts[1].steps[0].result.strike,inboxIntent(seen))
 const again=send(send(loseInbox(changed),'menu'),'resume')
 const retry=read(send(again,'retry'))
 assert.deepEqual(retry.attempts[2],next.attempts[1])
 assert.deepEqual(retry.economy,next.economy)
})

test('B7.2e1 · an old visit cannot resume, revise or restart even at the same attempt number',()=>{
 const menu=send(lost,'menu'),back=send(menu,'resume'),again=send(back,'menu')
 const stale=read(menu).ticket
 assert.throws(()=>read(send(again,'resume',{ticket:stale})),/stale-attempt/)
 assert.throws(()=>read(send(back,'retry',{ticket:read(lost).ticket})),/stale-attempt/)
 assert.throws(()=>previewInboxChange(back,revise(lost)),/stale-attempt/)
 assert.throws(()=>inboxRewardsAfterLoss(back,read(lost).ticket,team),/stale-attempt/)
 const list=send(back,'challenges'),select=send(list,'select',{boss:1})
 const reopened=send(select,'challenges')
 assert.throws(()=>read(send(reopened,'select',{boss:2,ticket:read(list).ticket})),/stale-attempt/)
})

test('B7.2e1 · reject unpaid bosses, forged results, invalid navigation and actions during visits',()=>{
 const list=send(lost,'challenges'),menu=send(lost,'menu')
 for(const boss of [0,3,10,'1'])assert.throws(()=>read(send(list,'select',{boss})),/unavailable-boss/)
 for(const type of ['win','loss','draw','menu','challenges','resume','select'])
  assert.throws(()=>read(send(start,type)))
 for(const bad of [send(lost,'select',{boss:1}),send(menu,'challenges'),send(list,'select'),
  send(list,'select',{boss:1,fragment:true}),send(menu,'resume',{health:{}}),send(menu,'retry'),
  send(list,'play',{from:0,moves:[['end']]}),append(list,revise(list))])assert.throws(()=>read(bad))
 assert.throws(()=>previewInboxChange(menu,revise(menu)),/wrong-phase/)
 const snapshot=read(list)
 snapshot.pause.bosses.push(3)
 assert.deepEqual(read(list).pause.bosses,[1,2])
})

test('B7.2e1 · B7.2e keeps its original result shape and rejects the new event types',()=>{
 const {pause,...original}=read(lost)
 assert.equal(pause.phase,'lost')
 assert.deepEqual(read({...lost,rules}),original)
 for(const type of ['menu','challenges'])assert.throws(()=>read({...send(lost,type),rules}))
 assert.equal(read(start).pause,null)
 assert.equal(read(send(lost,'retry')).pause,null)
})
