import test from 'node:test'
import assert from 'node:assert/strict'
import {auditorEntry} from './b7-auditor-fixture.mjs'
import {auditorIntent,stepAuditorCycle as step,cycleRules,rules,replayAuditor} from './b7-auditor.mjs'
const entry=auditorEntry(),end=['end']
const play=moves=>replayAuditor({rules:cycleRules,entry,moves}).final

test('B7.7c · third distinct card keeps the shield and its removed part never reflects',()=>{
 const two=play([end,['g'],['d']])
 const a=step(two,end).result
 assert.deepEqual(a.stripped,[5,5,5])
 assert.deepEqual(a.blocked,[1,1,1])
 assert.equal(a.interrupted,false)
 const three=step(two,['v',0]).state
 const b=step(three,end).result
 assert.deepEqual(b.stripped,[0,0,0])
 assert.equal(b.interrupted,true)
 assert.equal(b.blocked[1],6)
 assert.equal(b.blocked[2],6)
})
test('B7.7c · order of the same three abilities changes the report by four',()=>{
 const s=play([['a'],end,end])
 const paths=[[['a'],['Nox-0'],['Nox-2',1]],[['Nox-0'],['Nox-2',1],['a']]]
 const [early,late]=paths.map(ms=>ms.reduce((a,m)=>step(a,m).state,s))
 assert.deepEqual([early.heroes.boss,early.heroes.energy],[late.heroes.boss,late.heroes.energy])
 assert.deepEqual([auditorIntent(early).force,auditorIntent(late).force],[22,18])
 const after=step(early,end).state
 assert.equal(after.opening.findings,0)
 assert.deepEqual(after.opening.recent,['Nox-0','Nox-2'])
 assert.throws(()=>step(after,end))
})
test('B7.7c · lethal fire cancels both shield removal and strike',()=>{
 const a=play([end,['g']])
 a.heroes.boss=a.opening.boss=2
 a.heroes.fire=[3]
 const {state,result}=step(a,end)
 assert.deepEqual([state.outcome,result.strike,result.stripped],['win',null,[0,0,0]])
 assert.deepEqual(state.heroes.hand,[])
})
test('B7.7c · replay rejects extra endings, old versions and supplied history',()=>{
 const log={rules:cycleRules,entry,moves:[['a'],end,end,['a'],end]}
 assert.deepEqual(replayAuditor(JSON.parse(JSON.stringify(log))).final,play(log.moves))
 assert.throws(()=>replayAuditor({...log,rules}))
 assert.throws(()=>replayAuditor({...log,recent:[]}))
 assert.throws(()=>play(log.moves.concat([end])))
})
