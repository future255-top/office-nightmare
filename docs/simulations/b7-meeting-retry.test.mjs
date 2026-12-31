import test from 'node:test'
import assert from 'node:assert/strict'
import {meetingLog,play,finish,append} from './b7-meeting-log.mjs'
import {meetingEntry} from './b7-meeting-fixture.mjs'
import {meetingTurn as turn,confirmMeetingMove as confirm} from './b7-meeting-turn.mjs'
import {surrender} from './b7-meeting-retry-check.mjs'
import {replayMeetingAttempts as read,meetingChoicesAfterLoss as choices,previewMeetingChange as preview} from './b7-meeting-retry.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const log=meetingLog(),base=read(log),lost=finish(log,'loss')
const last=x=>read(x).attempts.at(-1).final
const heal={kind:'heal'},team=['aegis','elixir','oracle']
const improve={kind:'II',cardId:'aegis-validacia'}
const revise=(x,team,choice)=>append(x,'revise',{team,choice})

test('B7.6e · draw repeats and loss waits without carrying bonus, votes or deaths',()=>{
 const draw=finish(log,'draw')
 assert.deepEqual(last(draw),last(log))
 assert.equal(read(draw).ticket.attempt,2)
 const next=finish(draw,'loss')
 assert.deepEqual([read(next).phase,read(next).ticket.attempt],['lost',2])
 const retried=read(reload(append(next,'retry')))
 assert.deepEqual(retried.attempts.map(a=>a.final.outcome),['draw','loss','active'])
 assert.deepEqual(retried.attempts[2].initial,base.attempts[0].initial)
 assert.deepEqual(retried.economy,base.economy)
 assert.equal(retried.ticket.attempt,3)
})
test('B7.6e · six challenges, menu and return invalidate stale decisions',()=>{
 const list=append(lost,'challenges')
 assert.deepEqual(read(list).pause.bosses,[1,2,3,4,5,6])
 const visit=append(list,'select',{boss:6})
 assert.equal(turn(visit).cursor,null)
 const back=append(append(visit,'menu'),'resume')
 assert.deepEqual(last(back),last(lost))
 assert.throws(()=>read(append(back,'retry',{ticket:read(lost).ticket})))
 assert.throws(()=>read(append(list,'select',{boss:7})))
 assert.throws(()=>confirm(append(back,'retry'),turn(log).cursor,['end']))
})
test('B7.6e · rest stays locked across revision, preview and restore',()=>{
 assert.deepEqual(choices(lost,read(lost).ticket,team),[heal])
 const changed=revise(lost,team,heal)
 assert.deepEqual(preview(lost,changed.events.at(-1)),last(reload(changed)))
 assert.deepEqual(last(changed).heroes.team.map(h=>h.hp),[48,34,30])
 assert.deepEqual(read(changed).economy.wins.slice(0,5),base.economy.wins.slice(0,5))
 assert.throws(()=>read(revise(lost,team,improve)))
})
test('B7.6e · locked upgrade keeps the wounds and cannot be changed to rest',()=>{
 const start=meetingLog(meetingEntry(['aegis','nexus','volt'],improve))
 const lost=play(start,surrender(last(start)))
 const next=['chronos','aegis','ember']
 assert.deepEqual(choices(lost,read(lost).ticket,next),[improve])
 const changed=revise(lost,next,improve)
 assert.deepEqual(last(changed).heroes.team.map(t=>t.hp),[16,25,14])
 assert.deepEqual(read(changed).economy.health,read(start).economy.health)
 assert.throws(()=>read(revise(lost,next,heal)))
 assert.throws(()=>read(revise(lost,team,improve)))
})
test('B7.6e · confirmations cannot reuse a tap or an equally long but different history',()=>{
 const cursor=turn(log).cursor
 const a=confirm(log,cursor,['d']),b=confirm(log,cursor,['v',0])
 assert.throws(()=>confirm(a,cursor,['end']))
 assert.throws(()=>confirm(a,turn(b).cursor,['end']))
 assert.deepEqual(turn(a),turn(reload(a)))
 assert.equal(turn(a).baseline.strike.needed,1)
 assert.equal(turn(finish(log,'win')).cursor,null)
})
