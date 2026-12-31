import test from 'node:test'
import assert from 'node:assert/strict'
import {endingEntry,toTurn13,endings} from './b7-hallucination-endings.mjs'
import {fightRules,cycleRules,stepHallucinationFight as step,hallucinationIntent as plan,
 hallucinationMoves,replayHallucination} from './b7-hallucination.mjs'
import {forecastHallucination as forecast,compareHallucination as compare} from './b7-hallucination-options.mjs'
const entry=endingEntry(),play=moves=>replayHallucination({rules:fightRules,entry,moves}).final
const before=play(toTurn13.slice(0,-1)),ready=play(toTurn13)
test('B7.8d · two copies, one choice per position and partial credit',()=>{
 const view=compare(before)
 assert.equal(view.baseline,null)
 assert.equal(view.puzzle.copies,2)
 const size=view.puzzle.cards.length
 assert.equal(hallucinationMoves(before).length,1+size+size*(size-1)/2)
 for(const [marks,n] of [[[],29],[[1],24],[[0,1],24],[[1,3],19]]){
  const next=step(before,['mirror',marks]).state
  assert.equal(plan(next).force,n)
  assert.deepEqual(next.heroes,before.heroes)
 }
 for(const marks of [[1,1],[3,1],[1,2,3]])assert.throws(()=>step(before,['mirror',marks]))
 assert.throws(()=>forecast(before))
 assert.throws(()=>step(before,['end']))
 view.puzzle.cards[0].face='fake'
 assert.notDeepEqual(view,compare(before))
})
test('B7.8d · 7 HP against 11 HP, counter win, draw and defeat',()=>{
 assert.deepEqual([ready.heroes.team[0].hp,ready.heroes.boss],[7,11])
 for(const [outcome,path] of Object.entries(endings)){
  const final=play(toTurn13.concat(path))
  assert.equal(final.outcome,outcome)
  assert.equal(plan(final),null)
  assert.throws(()=>step(final,['end']))
  const last=path.slice(0,-1).reduce((s,m)=>step(s,m).state,ready)
  const f=forecast(last)
  assert.equal(f.outcome,outcome)
  assert.equal(f.finish,outcome==='loss'?'strike':'counter')
 }
 assert.throws(()=>replayHallucination({rules:cycleRules,entry,moves:toTurn13}))
})
test('B7.8d · comparisons never spend energy or expose the next deal',()=>{
 const s=play(toTurn13.slice(0,1)),original=structuredClone(s)
 const view=compare(s)
 for(const {forecast:f} of view.choices){
  const next=step(step(s,f.move).state,['end']).state
  assert.deepEqual(f.team.map(t=>t.hp),next.heroes.team.map(t=>t.hp))
  assert.deepEqual(f.next,{energy:next.heroes.energy,handSize:next.heroes.hand.length})
  assert.equal(f.boss,next.heroes.boss)
 }
 assert.deepEqual(s,original)
})
