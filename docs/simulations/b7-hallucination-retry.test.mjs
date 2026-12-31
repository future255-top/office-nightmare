import test from 'node:test'
import assert from 'node:assert/strict'
import {hallucinationLog,play,append,finish} from './b7-hallucination-log.mjs'
import {surrender} from './b7-hallucination-retry-check.mjs'
import {replayHallucinationAttempts as read,previewHallucinationChange as preview,hallucinationRewardsAfterLoss as rewards} from './b7-hallucination-retry.mjs'
import {hallucinationTurn as turn,confirmHallucinationMove as confirm} from './b7-hallucination-turn.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const log=hallucinationLog(),base=read(log),lost=finish(log,'loss')
const last=x=>read(x).attempts.at(-1).final
const revise=(x,team,reward)=>append(x,'revise',{team,reward})

test('B7.8e · a draw clears history, loss waits and retry restores the exact deck',()=>{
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
test('B7.8e · eight challenges and resume invalidate stale confirmation',()=>{
 const list=append(lost,'challenges')
 assert.deepEqual(read(list).pause.bosses,[1,2,3,4,5,6,7,8])
 const visit=append(list,'select',{boss:8})
 assert.equal(turn(visit).cursor,null)
 const back=append(append(visit,'menu'),'resume')
 assert.deepEqual(last(back),last(lost))
 assert.throws(()=>read(append(back,'retry',{ticket:read(lost).ticket})))
 assert.throws(()=>read(append(list,'select',{boss:9})))
 assert.throws(()=>confirm(append(back,'retry'),turn(log).cursor,['mirror',[]]))
})
test('B7.8e · substitute trio cancels only the last reward, then the original can be restored',()=>{
 const team=['chronos','hex','nox']
 assert.deepEqual(rewards(lost,read(lost).ticket,team),[])
 const changed=revise(lost,team,null)
 assert.deepEqual(preview(lost,changed.events.at(-1)),last(reload(changed)))
 assert.deepEqual(read(changed).economy.claims,base.economy.claims.slice(0,-1))
 assert.deepEqual(read(changed).economy.wins,base.economy.wins)
 const again=play(changed,surrender(last(changed)))
 const restored=revise(again,log.entry.team,log.entry.reward)
 assert.deepEqual(last(restored),last(log))
 assert.deepEqual(read(restored).economy,base.economy)
 assert.throws(()=>read(revise(lost,team,log.entry.reward)))
 assert.throws(()=>read(revise(lost,log.entry.team,null)))
})
test('B7.8e · same-length different history, duplicate tap, forged assessment',()=>{
 const {cursor,puzzle,baseline}=turn(log)
 assert.equal(puzzle.copies,1)
 assert.equal(baseline,null)
 assert.throws(()=>confirm(log,cursor,['end']))
 const a=confirm(log,cursor,['mirror',[2]]),b=confirm(log,cursor,['mirror',[]])
 assert.equal(turn(a).puzzle,null)
 assert.equal(turn(a).baseline.strike.force,16)
 assert.equal(turn(b).baseline.strike.force,21)
 assert.throws(()=>confirm(a,cursor,['end']))
 assert.throws(()=>confirm(a,turn(b).cursor,['end']))
 assert.throws(()=>confirm(a,{...turn(a).cursor,copies:0},['end']))
 assert.deepEqual(turn(a),turn(reload(a)))
 assert.equal(turn(finish(log,'win')).cursor,null)
})
