import test from 'node:test'
import assert from 'node:assert/strict'
import {corporateLog,play,finish,append} from './b7-corporate-log.mjs'
import {corporateEntry} from './b7-corporate-fixture.mjs'
import {corporateTurn as turn,confirmCorporateMove as confirm} from './b7-corporate-turn.mjs'
import {toTurn29} from './b7-corporate-endings.mjs'
import {surrender} from './b7-corporate-retry-check.mjs'
import {replayCorporateAttempts as read,corporateChoicesAfterLoss as choices,previewCorporateChange as preview} from './b7-corporate-retry.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const log=corporateLog(),base=read(log),lost=finish(log,'loss')
const last=x=>read(x).attempts.at(-1).final
const heal={kind:'heal'},team=['aegis','elixir','oracle']
const improve={kind:'II',cardId:'aegis-sklad'}
const revise=(x,team,choice)=>append(x,'revise',{team,choice})

test('B7.9e · draw repeats and loss waits without carrying bonus, cover or deaths',()=>{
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
test('B7.9e · nine challenges, menu and return invalidate stale decisions',()=>{
 const list=append(lost,'challenges')
 assert.deepEqual(read(list).pause.bosses,[1,2,3,4,5,6,7,8,9])
 const visit=append(list,'select',{boss:9})
 assert.equal(turn(visit).cursor,null)
 const back=append(append(visit,'menu'),'resume')
 assert.deepEqual(last(back),last(lost))
 assert.throws(()=>read(append(back,'retry',{ticket:read(lost).ticket})))
 assert.throws(()=>read(append(list,'select',{boss:10})))
 assert.throws(()=>confirm(append(back,'retry'),turn(log).cursor,['end']))
})
test('B7.9e · rest stays locked across revision, preview and restore',()=>{
 assert.deepEqual(choices(lost,read(lost).ticket,team),[heal])
 const changed=revise(lost,team,heal)
 assert.deepEqual(preview(lost,changed.events.at(-1)),last(reload(changed)))
 assert.deepEqual(last(changed).heroes.team.map(h=>h.hp),[48,34,30])
 assert.deepEqual(read(changed).economy.wins.slice(0,8),base.economy.wins.slice(0,8))
 assert.throws(()=>read(revise(lost,team,improve)))
})
test('B7.9e · locked upgrade keeps the wounds and cannot be changed to rest',()=>{
 const start=corporateLog(corporateEntry(['aegis','oracle','volt'],improve))
 const lost=play(start,surrender(last(start)))
 const next=['elixir','aegis','ember']
 assert.deepEqual(choices(lost,read(lost).ticket,next),[improve])
 const changed=revise(lost,next,improve)
 assert.deepEqual(last(changed).heroes.team.map(t=>t.hp),[17,28,14])
 assert.deepEqual(read(changed).economy.health,read(start).economy.health)
 assert.throws(()=>read(revise(lost,next,heal)))
 assert.throws(()=>read(revise(lost,['aegis','nexus','volt'],improve)))
})
test('B7.9e · confirmations cannot reuse a tap or an equally long but different history',()=>{
 const cursor=turn(log).cursor
 const a=confirm(log,cursor,['u']),b=confirm(log,cursor,['A'])
 assert.throws(()=>confirm(a,cursor,['end']))
 assert.throws(()=>confirm(a,turn(b).cursor,['end']))
 assert.deepEqual(turn(a),turn(reload(a)))
 assert.equal(turn(a).baseline.strike.record,1)
 assert.equal(turn(finish(log,'win')).cursor,null)
})

test('B7.9e · door choice after reload cannot be applied twice or reused after a draw',()=>{
 const cut=toTurn29.findIndex(m=>m[0]==='cover')
 const atDoor=play(log,toTurn29.slice(0,cut))
 const {cursor,covers}=turn(atDoor)
 assert.equal(covers.length,2)
 const guard=confirm(reload(atDoor),cursor,['cover',0])
 assert.equal(turn(guard).baseline.strike.choice,0)
 assert.throws(()=>confirm(guard,cursor,['cover','team']))
 const draw=finish(log,'draw')
 const again=play(draw,toTurn29.slice(0,cut))
 assert.deepEqual(turn(again).covers,covers)
 assert.throws(()=>confirm(again,cursor,['cover',0]))
 assert.equal(turn(confirm(again,turn(again).cursor,['cover','team'])).baseline.strike.choice,'team')
})
