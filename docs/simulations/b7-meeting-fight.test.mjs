import test from 'node:test'
import assert from 'node:assert/strict'
import {meetingBattle,meetingMoves,meetingIntent,stepMeetingFight as step,replayMeeting,cycleRules,fightRules} from './b7-meeting.mjs'
import {startMeeting} from './b7-meeting-entry.mjs'
import {endingEntry,toTurn15,endings} from './b7-meeting-endings.mjs'
import {compareMeeting} from './b7-meeting-options.mjs'

const entry=endingEntry(),end=['end']
const play=moves=>replayMeeting({rules:fightRules,entry,moves})
const last=play(toTurn15).final
test('B7.6d · earned turn 15 permits three outcomes from the same hand',()=>{
 assert.deepEqual([last.heroes.turn,last.heroes.boss,last.heroes.team.map(h=>h.hp)],[15,1,[11,0,0]])
 for(const [outcome,path] of Object.entries(endings)){
  const {final,steps}=play(toTurn15.concat(path))
  assert.equal(final.outcome,outcome)
  assert.equal(meetingIntent(final),null)
  assert.deepEqual(meetingMoves(final),[])
  assert.throws(()=>step(final,end))
  if(outcome==='draw')assert.ok(steps.at(-1).result.reflected>0)
 }
 assert.throws(()=>replayMeeting({rules:cycleRules,entry,moves:toTurn15}))
})
test('B7.6d · comparison separates lethal cast, lethal reflection and attack',()=>{
 const copy=structuredClone(last),{baseline,choices}=compareMeeting(last)
 assert.deepEqual([baseline.finish,baseline.outcome],['strike','loss'])
 const f=k=>choices.find(c=>c.forecast.move[0]===k).forecast
 assert.deepEqual([f('d').finish,f('d').strike,f('d').outcome],['card',null,'win'])
 assert.deepEqual([f('!0').finish,f('!0').outcome],['counter','draw'])
 assert.deepEqual(last,copy)
})
test('B7.6d · phase uses opening HP and debate resets only on a full block',()=>{
 const s=meetingBattle(startMeeting(entry))
 s.heroes.boss=s.opening.boss=s.opening.before=77
 const a=step(s,['d']).state
 assert.equal(meetingIntent(a).phase,1)
 const b=step(a,end).state
 assert.equal(meetingIntent(b).force,18)
 const slot=meetingIntent(b).target[0]
 b.heroes.team[slot].shield=17
 assert.equal(step(b,end).state.opening.discussionBonus,3)
 b.heroes.team[slot].shield=18
 assert.equal(step(b,end).state.opening.discussionBonus,0)
})
test('B7.6d · restart after each cycle and reject supplied state',()=>{
 const {steps}=play(toTurn15)
 for(const [i,t] of steps.entries()){
  if(!t.result||t.state.heroes.turn%3!==1)continue
  const log={rules:fightRules,entry,moves:toTurn15.slice(0,i+1)}
  assert.deepEqual(replayMeeting(JSON.parse(JSON.stringify(log))).final,t.state)
  assert.throws(()=>replayMeeting({...log,discussionBonus:0}))
 }
})
