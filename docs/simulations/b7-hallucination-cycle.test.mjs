import test from 'node:test'
import assert from 'node:assert/strict'
import {hallucinationEntry} from './b7-hallucination-fixture.mjs'
import {choose} from './b7-hallucination-cards-check.mjs'
import {hallucinationIntent as plan,stepHallucinationCycle as step,cycleRules,rules,replayHallucination} from './b7-hallucination.mjs'
const entry=hallucinationEntry(),end=['end'],mirror=['mirror',[2]]
const play=moves=>replayHallucination({rules:cycleRules,entry,moves}).final

test('B7.8c · memory lasts for the second turn only',()=>{
 const s=play([mirror,['a'],end])
 assert.deepEqual(plan(s).resistant,['a'])
 assert.deepEqual(s.opening.life,[25,27,16])
 assert.deepEqual(choose(s),['A'])
 const t=step(s,end).state
 assert.deepEqual(t.opening.learned,[])
 assert.deepEqual(t.opening.life,[17,19,8])
 assert.equal(plan(t).extra,1)
 const a=step(t,['a']).state
 assert.equal(a.heroes.energy,2)
 assert.equal(a.heroes.boss,156)
 assert.equal(plan(a).extra,0)
})
test('B7.8c · mirror is derived from the new deal, no automatic skip',()=>{
 assert.throws(()=>play([end]))
 const s=play([mirror,['a'],end,end,end])
 assert.deepEqual(s.opening.life,[17,1,8])
 assert.deepEqual(s.opening.openingHand.map(c=>c.key),['d','A','v','r','a'])
 assert.equal(s.opening.second,3)
 assert.equal(plan(s).pending,true)
 assert.throws(()=>step(s,choose(s)))
})
test('B7.8c · lethal fire cancels the strike, no new hand',()=>{
 const s=play([mirror])
 s.heroes.boss=s.opening.boss=2
 s.heroes.fire=[3]
 const {state,result}=step(s,end)
 assert.deepEqual([state.outcome,result.strike,state.opening],['win',null,null])
 assert.deepEqual(state.heroes.hand,[])
})
test('B7.8c · no injection of memory or expansion of older rules',()=>{
 const log={rules:cycleRules,entry,moves:[mirror,['a'],end,end,end]}
 assert.deepEqual(replayHallucination(JSON.parse(JSON.stringify(log))).final,play(log.moves))
 assert.throws(()=>replayHallucination({...log,rules}))
 assert.throws(()=>replayHallucination({...log,learned:['a']}))
})
