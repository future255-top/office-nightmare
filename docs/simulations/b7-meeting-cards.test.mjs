import test from 'node:test'
import assert from 'node:assert/strict'
import {meetingEntry} from './b7-meeting-fixture.mjs'
import {meetingIntent,meetingMoves,stepMeetingCard,replayMeeting,rules} from './b7-meeting.mjs'

const play=moves=>replayMeeting({rules,entry:meetingEntry(),moves})
function attendance(){
 const s=play([]).final
 s.heroes.turn=s.opening.turn=2
 s.opening.swapped=false
 return s
}
test('Two Aegis cards give one vote, the Volt chain gives one more',()=>{
 const {initial,steps,final}=play([['v',0],['d'],['Volt-1']])
 assert.deepEqual(steps.map(t=>t.speaker),[0,0,2])
 assert.deepEqual(steps.map(t=>meetingIntent(t.state).needed),[1,1,0])
 assert.deepEqual(steps.map(t=>t.state.heroes.boss),[152,143,131])
 assert.deepEqual(initial.opening.spoke,[])
 assert.deepEqual(final.opening.spoke,[0,2])
 assert.deepEqual(meetingIntent(final).upcoming,['Povinná účasť','Zamietnutá námietka'])
 assert.deepEqual(meetingMoves(final),[])
 const one=play([['Volt-1']]).final
 assert.equal(meetingIntent(one).needed,1)
})
test('Attendance credits the caster, then checks the other owners again',()=>{
 const s=attendance(),a=stepMeetingCard(s,['Nexus-0',2]).state
 assert.deepEqual(meetingIntent(a).forces,[11,6,11])
 const b=stepMeetingCard(s,['v',0]).state
 assert.throws(()=>stepMeetingCard(b,['d']),/poradie/)
 const c=stepMeetingCard(b,['Volt-1']).state
 assert.ok(meetingMoves(c).every(m=>m[0]!=='d'))
 assert.deepEqual(b.opening.spoke,[0])
})
test('A payable ultimate also reserves a speaking slot, an unaffordable one does not',()=>{
 const s=attendance()
 s.opening.spoke=[0]
 Object.assign(s.heroes,{hand:['d'],charge:6,energy:2})
 assert.deepEqual(meetingMoves(s),[['!1'],['!2']])
 assert.throws(()=>stepMeetingCard(s,['!0']))
 const u=stepMeetingCard(s,['!2']).state
 assert.deepEqual(u.opening.spoke,[0,2])
 assert.equal(u.heroes.usedBy,'volt')
 s.heroes.energy=1
 assert.deepEqual(meetingMoves(s),[['d']])
 assert.deepEqual(stepMeetingCard(s,['d']).state.opening.spoke,[0])
})
test('A card-only log rejects invented votes, extra targets and end commands',()=>{
 const record={entry:meetingEntry(),moves:[],rules}
 for(const m of [['end'],['v'],['d',1],['v',3],['!1'],['Volt-0'],null])
  assert.throws(()=>replayMeeting({...record,moves:[m]}))
 assert.throws(()=>replayMeeting({...record,spoke:[0,1]}))
 assert.throws(()=>replayMeeting({...record,rules:'future'}))
})
