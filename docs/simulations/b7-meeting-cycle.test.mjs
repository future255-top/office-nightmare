import test from 'node:test'
import assert from 'node:assert/strict'
import {meetingEntry} from './b7-meeting-fixture.mjs'
import {cycleRules,rules,meetingMoves,meetingIntent,replayMeeting,stepMeetingCycle} from './b7-meeting.mjs'

const end=['end'],normal=[['v',0],['Volt-1'],end]
const log=moves=>({rules:cycleRules,entry:meetingEntry(),moves})
const play=moves=>replayMeeting(log(moves))
test('Two missing shield points escalate the next debate, a full block prevents it',()=>{
 const {final:s}=play([...normal,end,['v',0],['Volt-2',0]])
 assert.equal(meetingIntent(s).missingShield,2)
 const partial=stepMeetingCycle(s,end)
 assert.deepEqual(partial.result.loss,[2,0,0])
 assert.equal(partial.state.opening.discussionBonus,3)
 const full=stepMeetingCycle(stepMeetingCycle(s,['Nexus-0',0]).state,end)
 assert.equal(full.result.interrupted,true)
 assert.equal(full.state.opening.discussionBonus,0)
 assert.equal(full.state.heroes.team[0].shield,1)
})
test('Cycle and older logs keep their original boundaries',()=>{
 const record=log([...normal,end,end])
 const {final}=replayMeeting(record)
 assert.deepEqual(replayMeeting(JSON.parse(JSON.stringify(record))).final,final)
 assert.throws(()=>stepMeetingCycle(final,['end']),/cyklus/)
 assert.throws(()=>stepMeetingCycle(final,meetingMoves(final)[0]),/cyklus/)
 assert.throws(()=>replayMeeting({...record,rules}))
 assert.throws(()=>play([['end',0]]))
})
