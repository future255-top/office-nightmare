import test from 'node:test'
import assert from 'node:assert/strict'
import {auditorLog,play,finish,append} from './b7-auditor-log.mjs'
import {auditorEntry} from './b7-auditor-fixture.mjs'
import {toTurn21,endings} from './b7-auditor-endings.mjs'
import {auditorPlan as plan,auditorTurn,confirmAuditorMove as confirm} from './b7-auditor-turn.mjs'
import {replayAuditorAttempts as read,settleAuditor} from './b7-auditor-retry.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const end=['end'],log=auditorLog(),late=play(log,toTurn21)
test('B7.7e1 · a comparison confirms one move at a time and never trusts a predicted result',()=>{
 const partial=play(auditorLog(auditorEntry()),[['a'],end,end])
 const seq=[['a'],['Nox-0'],['Nox-2',1]]
 const p=plan(partial,seq)
 assert.equal(p.choices.length,6)
 assert.deepEqual(p.cursor,auditorTurn(partial).cursor)
 assert.deepEqual(p.history.recent,['a'])
 const best=p.choices.find(t=>t.hp[0]===4)
 best.hp[0]=48
 best.outcome='win'
 const next=confirm(partial,p.cursor,best.moves[0])
 assert.deepEqual(next.events.at(-1).moves,[best.moves[0]])
 assert.throws(()=>confirm(next,p.cursor,best.moves[1]))
 const rest=plan(reload(next),best.moves.slice(1))
 assert.deepEqual(rest.choices[0].hp,[4,19,8])
 assert.equal(read(next).phase,'active')
 assert.throws(()=>confirm(next,{...rest.cursor,choices:[]},end))
 assert.throws(()=>plan(next,null))
 assert.throws(()=>plan(next,[['end']]))
})
test('B7.7e1 · draw restores a clean plan and an old cursor cannot spend the next attempt',()=>{
 const p=plan(late,[['v',0],['!0']])
 assert.equal(p.baseline.outcome,'loss')
 assert.deepEqual(p.choices.map(t=>t.outcome),['draw','draw'])
 const initial=plan(log)
 const drawn=finish(log,'draw')
 const fresh=plan(reload(drawn))
 assert.equal(fresh.cursor.ticket.attempt,2)
 assert.deepEqual(fresh.history,initial.history)
 assert.deepEqual(fresh.history.recent,[])
 assert.deepEqual(fresh.baseline,initial.baseline)
 assert.throws(()=>confirm(drawn,initial.cursor,['h']))
 assert.throws(()=>confirm(drawn,p.cursor,['d']))
})
test('B7.7e1 · challenges close the plan, revision changes the hand, victory closes it again',()=>{
 const lost=finish(log,'loss'),list=append(lost,'challenges')
 const back=append(append(list,'select',{boss:7}),'resume')
 for(const record of [lost,list,back]){
  const p=plan(record)
  assert.deepEqual([p.cursor,p.history,p.baseline,p.choices],[null,null,null,[]])
 }
 const changed=append(back,'revise',{team:['chronos','hex','nox'],reward:null})
 assert.notDeepEqual(plan(changed).history.options,plan(log).history.options)
 assert.throws(()=>confirm(changed,plan(log).cursor,['h']))
 const retry=append(back,'retry')
 const won=play(retry,toTurn21.concat([['d']]))
 const final=plan(reload(won))
 assert.deepEqual([final.phase,final.cursor,final.history,final.choices],['victory-pending',null,null,[]])
 assert.deepEqual(settleAuditor(won),settleAuditor(play(log,toTurn21.concat(endings.win))))
})
