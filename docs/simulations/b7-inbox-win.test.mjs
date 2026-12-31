import test from 'node:test'
import assert from 'node:assert/strict'
import {applyBattle} from './b5/rewards.mjs'
import {rules,visitRules,replayInboxAttempts,settleInbox} from './b7-inbox-retry.mjs'
import {loseInbox} from './b7-inbox-retry-check.mjs'
import {inboxLog,send,winInbox,toFinalTurn} from './b7-inbox-fixture.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const settle=log=>settleInbox(reload(log))
const finish=(log,...suffix)=>send(log,'play',{from:0,moves:[...toFinalTurn,...suffix]})

test('B7.2f · settle card and fire wins exactly once in both attempt formats',()=>{
 for(const version of [rules,visitRules]){
  const log=inboxLog('Elixir',version)
  const won=winInbox(log),saved=reload(won)
  const pending=replayInboxAttempts(won),result=settleInbox(won)
  assert.deepEqual(result,settle(finish(log,['v',0],['d'])))
  const {economy:e,rescued,recovery}=result
  assert.deepEqual(e.wins.map(w=>w.boss),[1,2,3])
  assert.deepEqual(e.wins.slice(0,2),pending.economy.wins)
  assert.deepEqual(e.claims,pending.economy.claims)
  assert.deepEqual([e.points,e.wins[2].kind,e.wins[2].offers,e.entry,e.transfer],[0,'kitchen',0,undefined,undefined])
  assert.deepEqual([rescued,e.health.hex],['hex',{hp:29,wound:false,down:false}])
  assert.deepEqual(recovery.map(c=>[c.id,c.before,c.hp,c.cap]),[
   ['aegis',1,25,48],['chronos',0,16,24],['ember',0,14,21]])
  assert.deepEqual(e.health.chronos,{hp:16,wound:true,down:true})
  const duplicate=applyBattle(e,{type:'confirm',outcome:'win',boss:3,seed:47,campaignNo:1,participants:log.entry.team},
   {life:[1,0,0],rescued:'volt'})
  assert.equal(duplicate.reason,'repeat-win')
  assert.deepEqual(duplicate.state,e)
  assert.deepEqual(settle(won),result)
  assert.deepEqual(won,saved)
  assert.deepEqual(replayInboxAttempts(won),pending)
 }
})

test('B7.2f · only the last team counts after a visit, revision, draw, defeat and retry',()=>{
 const target=inboxLog('Nox',visitRules)
 const changed={...target,entry:{...target.entry,team:['nox','ember','elixir'],reward:{kind:'II',key:'w'}}}
 const list=send(loseInbox(changed),'challenges')
 const back=send(send(list,'select',{boss:2}),'resume')
 const revised=send(back,'revise',{team:target.entry.team,reward:target.entry.reward})
 const draw=finish(revised,['!0'],['end'])
 const again=send(loseInbox(draw),'retry')
 const won=winInbox(again),result=settle(won)
 assert.deepEqual(replayInboxAttempts(won).attempts.map(t=>t.final.outcome),['loss','draw','loss','win'])
 assert.deepEqual(result,settle(winInbox(target)))
 assert.deepEqual(result.economy.wins[2].participants,target.entry.team)
 assert.equal(result.rescued,'oracle')
 assert.equal(result.economy.health.nox.down,false)
})

test('B7.2f · the third rescue follows each route and does not change earlier rewards',()=>{
 for(const [first,third] of Object.entries({Elixir:'hex',Oracle:'hex',Hex:'oracle',Volt:'oracle',
  Aurora:'oracle',Nexus:'oracle',Nox:'oracle'})){
  const log=winInbox(inboxLog(first))
  const {economy,rescued}=settle(log)
  assert.equal(rescued,third)
  assert.equal(Object.keys(economy.health).length,6)
  assert.deepEqual(economy.claims.map(c=>c.after),[1,2])
 }
})

test('B7.2f · refuse unfinished, lost, drawn and paused records, fabricated wins and duplicate plays',()=>{
 const log=inboxLog('Elixir',visitRules),lost=loseInbox(log),won=winInbox(log)
 for(const bad of [log,lost,send(lost,'menu'),send(lost,'challenges'),send(lost,'retry'),
  finish(log,['!0'],['end']),send(log,'play',{from:0,moves:toFinalTurn}),send(log,'win'),
  {...won,events:won.events.concat(won.events)},settle(won),replayInboxAttempts(won)])
  assert.throws(()=>settle(bad))
 for(const extra of [{rescued:'nox'},{life:[48,32,28]},{economy:{}},{team:[]},{outcome:'win'}]){
  assert.throws(()=>settle({...won,...extra}))
  assert.throws(()=>settle({...won,events:[{...won.events[0],...extra}]}))
 }
})
