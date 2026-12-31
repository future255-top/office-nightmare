import test from 'node:test'
import assert from 'node:assert/strict'
import {endingEntry,toTurn16,endings} from './b7-meeting-turn16.mjs'
import {replayMeeting,meetingMoves,meetingIntent,stepMeetingFight,fightRules,cycleRules} from './b7-meeting.mjs'
import {compareMeeting} from './b7-meeting-options.mjs'

const record={rules:fightRules,entry:endingEntry(),moves:toTurn16}
const {steps,final:solo}=replayMeeting(record)
const reload=x=>JSON.parse(JSON.stringify(x))
test('B7.6d1 · changing phase during a cycle does not change the current strike',()=>{
 const ninth=steps.find(t=>t.state.heroes.turn===9&&t.state.heroes.boss<=76).state
 assert.equal(ninth.opening.before,78)
 assert.equal(meetingIntent(ninth).phase,1)
 const tenth=steps.find(t=>t.state.heroes.turn===10).state
 assert.equal(tenth.opening.before,58)
 assert.equal(meetingIntent(tenth).phase,2)
 assert.equal(tenth.opening.discussionBonus,6)
 assert.throws(()=>replayMeeting({...record,rules:cycleRules}),/cyklus/)
})
test('B7.6d1 · the only living speaker can complete a vote, then draw by reflection',()=>{
 const h=solo.heroes
 assert.deepEqual([h.turn,h.energy,h.boss,h.team.map(t=>t.hp)],[16,3,8,[0,0,6]])
 assert.equal(meetingIntent(solo).needed,1)
 const ready=stepMeetingFight(solo,['d']).state
 assert.equal(meetingIntent(ready).needed,0)
 const copy=structuredClone(ready)
 const {baseline,choices}=compareMeeting(ready)
 assert.equal(baseline.outcome,'loss')
 const {forecast:f}=choices.find(t=>t.forecast.move[0]==='!2')
 assert.deepEqual([f.outcome,f.finish,f.counter.reflected,f.boss,f.next],['draw','counter',4,0,null])
 assert.equal(f.team[2].blocked,8)
 assert.equal(f.team[2].lost,6)
 assert.deepEqual(ready,copy)
})
test('B7.6d1 · same saved deal, three endings, no extra strike or action after any of them',()=>{
 for(const [outcome,tail] of Object.entries(endings)){
  const log=reload({...record,moves:toTurn16.concat(tail)})
  const {final,steps:all}=replayMeeting(log)
  assert.equal(final.outcome,outcome)
  assert.equal(final.heroes.turn,16)
  assert.deepEqual(meetingMoves(final),[])
  assert.equal(all.at(-1).result===null,outcome==='win')
  assert.throws(()=>stepMeetingFight(final,['end']),/skončil/)
  assert.deepEqual(tail.reduce((s,m)=>stepMeetingFight(s,m).state,solo),final)
 }
})
