import test from 'node:test'
import assert from 'node:assert/strict'
import {meetingEntry} from './b7-meeting-fixture.mjs'
import {meetingBattle,meetingMoves,meetingIntent,stepMeetingCycle as step,replayMeeting,cycleRules,rules} from './b7-meeting.mjs'
import {startMeeting} from './b7-meeting-entry.mjs'

const entry=meetingEntry(),first=meetingBattle(startMeeting(entry))
const end=['end'],moves=[['d'],['v',0],['Nexus-0',1],end]
const replay=actions=>replayMeeting({rules:cycleRules,entry,moves:actions})
test('B7.6 · chain, passive and second card of one owner count only once',()=>{
 const a=step(first,['Volt-1']).state
 assert.deepEqual(a.opening.spoke,[2])
 assert.equal(meetingIntent(a).needed,1)
 const b=replay(moves.slice(0,2)).final
 assert.deepEqual(b.opening.spoke,[0])
 assert.equal(meetingIntent(b).needed,1)
 assert.equal(meetingIntent(step(b,['Nexus-0',0]).state).needed,0)
 assert.deepEqual(first.opening.spoke,[])
})
test('B7.6 · insufficient vote swaps only the next two attacks',()=>{
 const {steps,final}=replay([end,end,end])
 assert.deepEqual(steps.map(t=>t.result.strike.name),['Tichý súhlas','Zamietnutá námietka','Povinná účasť'])
 assert.equal(final.opening.swapped,null)
 assert.equal(final.opening.discussionBonus,3)
 assert.throws(()=>step(final,end))
})
test('B7.6 · attendance checks a fresh owner before accepting another card',()=>{
 const a=replay(moves).final
 assert.deepEqual(meetingIntent(a).forces,[11,11,11])
 const b=step(a,['Volt-0']).state
 assert.deepEqual(meetingIntent(b).forces,[11,11,6])
 assert.throws(()=>step(b,['Volt-2',0]))
 const c=step(b,['Nexus-2']).state
 assert.deepEqual(meetingIntent(c).forces,[11,6,6])
 assert.ok(meetingMoves(c).some(m=>m[0]==='Volt-2'))
})
test('B7.6 · an affordable ultimate can satisfy attendance even with no card of that hero',()=>{
 const a=replay(moves).final
 a.heroes.charge=6
 const b=step(a,['!0']).state
 assert.deepEqual(meetingIntent(b).forces,[6,11,11])
 assert.equal(b.heroes.usedBy,'aegis')
 assert.ok(meetingMoves(b).every(m=>m[0][0]!=='!'))
})
test('B7.6 · restore from decisions alone and reject malformed events',()=>{
 assert.deepEqual(replayMeeting(JSON.parse(JSON.stringify({rules:cycleRules,entry,moves}))),replay(moves))
 assert.throws(()=>replayMeeting({rules,entry,moves}))
 assert.throws(()=>replayMeeting({rules,entry,moves:[],spoke:[1]}))
 for(const m of [['end',0],['d',1],['Volt-1','boss'],['Nexus-0',3],['!1'],['v']])
  assert.throws(()=>step(first,m))
})
