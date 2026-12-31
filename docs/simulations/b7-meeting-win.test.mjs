import test from 'node:test'
import assert from 'node:assert/strict'
import {meetingLog,finish,append} from './b7-meeting-log.mjs'
import {settleMeeting,replayMeetingAttempts} from './b7-meeting-retry.mjs'
import {rewardOptions,prepareTeam,claimChoice} from './b5/rewards.mjs'
import {partyOptions} from './b3-parties.mjs'
import {byId} from './b2-cards.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const log=meetingLog(),won=finish(log,'win'),paid=settleMeeting(won)
test('B7.6f · the seventh rescue completes the roster and heals only the winners',()=>{
 const pending=replayMeetingAttempts(won)
 assert.equal(pending.phase,'victory-pending')
 assert.equal(pending.economy.wins.length,6)
 const {economy:e,recovery,route,rescued}=paid
 assert.equal(rescued,'nox')
 assert.deepEqual(e.health.nox,{hp:27,wound:false,down:false})
 assert.deepEqual(recovery.map(t=>[t.id,t.before,t.hp,t.cap]),[
  ['aegis',11,30,48],['aurora',0,17,26],['volt',0,15,23]])
 assert.deepEqual(e.wins.slice(0,6),pending.economy.wins)
 assert.deepEqual(e.claims,pending.economy.claims)
 assert.equal(Object.keys(e.health).length,10)
 const teams=partyOptions(route,7,{health:e.health})
 assert.equal(teams.length,56)
 assert.ok(teams.every(t=>!t.members.includes('aurora')&&!t.members.includes('volt')))
 assert.deepEqual(settleMeeting(reload(won)),paid)
})
test('B7.6f · only Aegis can take the offer, no bonus for Nox or a substitute',()=>{
 const {economy:e}=paid,team=['aegis','nexus','nox']
 const {boss,options}=rewardOptions(e,team)
 assert.equal(boss,7)
 assert.ok(options.length)
 for(const {order} of options){
  assert.equal(byId.get(order.cardId).heroId,'aegis')
  const request={type:'confirm',team,boss,roster:'model',campaignNo:e.campaignNo,orders:[order]}
  const next=prepareTeam(e,request)
  assert.ok(next.result)
  assert.equal(next.state.claims.at(-1).after,7)
  assert.equal(claimChoice(next.state,7,order,'confirm').result,null)
  assert.equal(prepareTeam(e,{...request,orders:[order,order]}).result,null)
 }
 assert.equal(rewardOptions(e,['nexus','nox','oracle']).reason,'no-eligible-card')
})
test('B7.6f · retry and draw do not duplicate the rescue or alter purchases',()=>{
 for(const next of [append(finish(log,'loss'),'retry'),finish(log,'draw')]){
  assert.throws(()=>settleMeeting(next))
  assert.deepEqual(settleMeeting(finish(next,'win')),paid)
 }
})
test('B7.6f · the final event cannot supply HP, claim twice or replace the rescued hero',()=>{
 for(const record of [log,finish(log,'loss'),{...won,rescued:'hex'},append(won,'retry')])
  assert.throws(()=>settleMeeting(record))
 const forged=reload(won)
 forged.events.at(-1).life=[48,30,30]
 assert.throws(()=>settleMeeting(forged))
})
