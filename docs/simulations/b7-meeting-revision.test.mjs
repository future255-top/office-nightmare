import test from 'node:test'
import assert from 'node:assert/strict'
import {meetingLog,play,finish,append} from './b7-meeting-log.mjs'
import {replayMeetingAttempts as read} from './b7-meeting-retry.mjs'
import {meetingTurn as turn,confirmMeetingMove as confirm} from './b7-meeting-turn.mjs'
import {endingEntry,toTurn16,endings} from './b7-meeting-turn16.mjs'
import {meetingEntry} from './b7-meeting-fixture.mjs'
import {prepareMeeting} from './b7-meeting-entry.mjs'
import {roundTrip} from './b7-meeting-revision-check.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const heal={kind:'heal'}
test('B7.6e1 · a reserve enters after the paid rest, both revisions restore the right deal',()=>{
 const {sas}=meetingEntry().kitchen
 roundTrip(sas,prepareMeeting(sas),
  {team:['chronos','aegis','ember'],choice:heal},
  {team:['aurora','volt','nexus'],choice:heal},6)
})

test('B7.6e1 · two different reflection draws around a loss, visit and team change',()=>{
 const original=meetingLog()
 const first=finish(original,'draw')
 const lost=finish(first,'loss')
 const menu=append(append(lost,'challenges'),'select',{boss:6})
 const resumed=append(reload(menu),'resume')
 const revised=append(resumed,'revise',{team:endingEntry().kitchen.team,choice:heal})
 const deal=read(meetingLog(endingEntry()))
 assert.deepEqual(read(revised).attempts.at(-1).initial,deal.attempts[0].initial)
 const partial=play(revised,toTurn16)
 const a=turn(partial)
 const hit=confirm(reload(partial),a.cursor,['d'])
 const b=turn(hit)
 const ulti=confirm(hit,b.cursor,['!2'])
 assert.equal(turn(ulti).baseline.outcome,'draw')
 const drawn=confirm(reload(ulti),turn(ulti).cursor,['end'])
 const paid=read(reload(drawn))
 assert.equal(paid.ticket.attempt,4)
 assert.deepEqual(paid.attempts.map(t=>t.final.outcome),['draw','loss','draw','active'])
 assert.deepEqual(paid.attempts[3].initial,paid.attempts[2].initial)
 assert.deepEqual(paid.economy,read(revised).economy)
 assert.throws(()=>confirm(drawn,turn(revised).cursor,['d']))
 assert.throws(()=>confirm(drawn,b.cursor,['end']))
 const won=play(drawn,toTurn16.concat(endings.win))
 const final=read(reload(won))
 assert.deepEqual([final.phase,final.ticket,final.economy.wins.length],['victory-pending',null,6])
 assert.deepEqual(final.attempts.map(t=>t.final.outcome),['draw','loss','draw','win'])
 assert.equal(turn(won).cursor,null)
})
test('B7.6e1 · a play batch cannot borrow a fresh turn after a draw or append after defeat',()=>{
 const log=meetingLog(endingEntry())
 for(const tail of Object.values(endings)){
  const invalid=play(log,toTurn16.concat(tail,[['end']]))
  assert.throws(()=>read(reload(invalid)),/skončil/)
 }
 assert.equal(read(log).ticket.attempt,1)
})
