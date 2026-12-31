import test from 'node:test'
import assert from 'node:assert/strict'
import {hallucinationEntry} from './b7-hallucination-fixture.mjs'
import {startHallucination} from './b7-hallucination-entry.mjs'
import {hallucinationBattle,hallucinationIntent as plan,hallucinationMoves as moves,
 stepHallucinationCard,rules,replayHallucination} from './b7-hallucination.mjs'

const entry=hallucinationEntry(),first=hallucinationBattle(startHallucination(entry))
const cast=(s,...m)=>stepHallucinationCard(s,m).state
function staged(turn){
 const s=structuredClone(cast(first,'mirror',[2]))
 s.opening.turn=s.heroes.turn=turn
 if(turn!==1)s.opening.check=null
 return s
}
test('B7.8b · only one explicit mirror confirmation, no casts or implicit skip',()=>{
 assert.equal(moves(first).length,7)
 for(const m of [['end'],['a'],['mirror'],['mirror',[6]],['mirror',[1,2]],['mirror',[-1]]])
  assert.throws(()=>cast(first,...m))
 for(const [marks,n] of [[[2],16],[[0],21],[[],21]]){
  const next=cast(first,'mirror',marks)
  assert.deepEqual(next.heroes,first.heroes)
  assert.equal(next.rng,first.rng)
  assert.equal(plan(next).force,n)
  assert.throws(()=>cast(next,'mirror',[]))
 }
})
test('B7.8b · direct hits only, replay ignores no extra commands',()=>{
 const log={rules,entry,moves:[['mirror',[2]],['Nox-2',2],['a'],['Nox-1']]}
 const {final}=replayHallucination(JSON.parse(JSON.stringify(log)))
 assert.deepEqual(final.opening.learned,['a','Nox-1'])
 assert.equal(final.heroes.boss,152)
 assert.throws(()=>replayHallucination({...log,moves:[...log.moves,['end']]}))
 assert.throws(()=>replayHallucination({...log,learned:[]}))
})
test('B7.8b · resistance before ward, passive damage stays separate',()=>{
 const s=staged(2)
 s.opening.learned=['a','Nox-1']
 assert.equal(cast(s,'Nox-1').heroes.boss,169)
 assert.equal(cast(s,'u').heroes.boss,166)
 s.heroes.energy=1
 s.heroes.ward=s.opening.ward=3
 assert.equal(cast(s,'a').heroes.boss,173)
})
test('B7.8b · first ordinary card pays once after ulti, including discounted cards',()=>{
 const s=staged(3)
 s.heroes.charge=6
 const a=cast(s,'!2')
 assert.deepEqual([a.heroes.energy,plan(a).extra],[2,1])
 assert.throws(()=>cast(a,'u'))
 assert.equal(plan(a).extra,1)
 a.heroes.round.discount='a'
 const b=cast(a,'a')
 assert.deepEqual([b.heroes.energy,plan(b).extra],[1,0])
 assert.equal(cast(b,'Nox-2',0).heroes.energy,0)
})
