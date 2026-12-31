import test from 'node:test'
import assert from 'node:assert/strict'
import {meetingEntry} from './b7-meeting-fixture.mjs'
import {sasLog,finish} from './b7-sas-log.mjs'
import {startMeeting,prepareMeeting} from './b7-meeting-entry.mjs'

const source=meetingEntry(),{sas,team}=source.kitchen
const stop=prepareMeeting(sas),heal={kind:'heal'},upgrade={kind:'II',cardId:'aegis-validacia'}

test('B7.6a · same seed and slots, two different targets after a rest or upgrade',()=>{
 const rested=startMeeting(source),paid=startMeeting(meetingEntry(team,upgrade))
 for(const s of [rested,paid]){
  assert.deepEqual(s.first.heroes.hand,['v','g','d','Nexus-0','Volt-1'])
  assert.deepEqual(s.first.heroes.pile,['Nexus-2','Volt-0','Volt-2','Nexus-1'])
  assert.equal(s.ticket.boss,7)
  assert.deepEqual(s.announcement.upcoming,['Zamietnutá námietka','Povinná účasť'])
  assert.equal(s.announcement.needed,2)
  assert.equal(s.first.opening.swapped,null)
 }
 assert.deepEqual([rested.announcement.target,paid.announcement.target],[[0],[1]])
 assert.deepEqual([rested.first.heroes.team[0].hp,paid.first.heroes.team[0].hp],[48,25])
 assert.deepEqual([rested.deck[0].tier,paid.deck[0].tier],['I','II'])
 assert.equal(paid.attempt.economy.wins[2].kitchen.choice.kind,'heal')
})

test('B7.6a · wound persists through upgrade, fallen allies need rest, calls are isolated',()=>{
 const injured=['chronos','nexus','aegis']
 const paid=stop.start(injured,upgrade)
 assert.deepEqual(paid.first.heroes.team.map(t=>[t.hp,t.max]),[[16,24],[32,32],[25,48]])
 assert.deepEqual(paid.plan,stop.preview(injured,upgrade))
 assert.throws(()=>stop.start(['oracle','elixir','aegis'],upgrade))
 const restored=stop.start(['oracle','elixir','aegis'],heal)
 assert.deepEqual(restored.first.heroes.team.map(t=>t.hp),[30,34,48])
 paid.first.opening.spoke.push(2)
 paid.announcement.upcoming.pop()
 paid.first.heroes.hand.pop()
 assert.deepEqual(stop.start(injured,upgrade),startMeeting(meetingEntry(injured,upgrade)))
})

test('B7.6a · first-kitchen record, forged deal and missing sixth victory are rejected',()=>{
 for(const patch of [{rules:'B7.2g/first-kitchen/model/1'},{sas:sasLog()},{sas:finish(sasLog(),'draw')},
  {choice:null},{team:['aegis','nox','volt']},{ticket:{}},{seed:47}]){
  assert.throws(()=>startMeeting({...source,kitchen:{...source.kitchen,...patch}}))
 }
 assert.throws(()=>startMeeting({...source,opening:{}}))
})
