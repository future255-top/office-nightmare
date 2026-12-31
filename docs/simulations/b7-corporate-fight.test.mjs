import test from 'node:test'
import assert from 'node:assert/strict'
import {endingEntry,toTurn29,endings} from './b7-corporate-endings.mjs'
import {replayCorporate,fightRules,cycleRules,stepCorporateFight as step,corporateIntent as plan} from './b7-corporate.mjs'
import {compareCorporate as compare,forecastCorporate as forecast} from './b7-corporate-options.mjs'
const entry=endingEntry(),play=moves=>replayCorporate({rules:fightRules,entry,moves})
const entrance=toTurn29.slice(0,toTurn29.findIndex(m=>m[0]==='cover'))
const door=play(entrance).final,end=['end']

test('B7.9d · 96 HP replaces the next announcement exactly once, restart after door',()=>{
 const {steps,final}=play(toTurn29)
 assert.deepEqual(steps.filter(s=>s.result?.scene).map(s=>s.result.scene),['Druhé dvere'])
 assert.deepEqual([door.heroes.boss,door.opening.finalTurn,plan(door).pending],[96,9,true])
 const next=steps.find(s=>s.result?.strike?.choice===0).state
 assert.equal(plan(next).name,'Ľudská chyba')
 assert.equal(next.cover,undefined)
 assert.deepEqual([final.heroes.team[0].hp,final.heroes.boss],[7,7])
 assert.throws(()=>replayCorporate({rules:cycleRules,entry,moves:entrance}))
})
test('B7.9d · no accidental team selection, dead guard or second confirmation',()=>{
 const original=structuredClone(door),view=compare(door)
 assert.equal(view.baseline,null)
 assert.deepEqual(view.covers.map(f=>f.move),[['cover','team'],['cover',0]])
 for(const m of [end,['cover',1],['cover',null],['cover',0,1]])assert.throws(()=>step(door,m))
 assert.throws(()=>forecast(door))
 for(const f of view.covers){
  const confirmed=step(door,f.move).state
  assert.deepEqual(confirmed.heroes,door.heroes)
  assert.equal(confirmed.rng,door.rng)
  assert.throws(()=>step(confirmed,['cover',0]))
  const next=step(confirmed,end)
  assert.deepEqual(f.strike,next.result.strike)
  assert.deepEqual(f.team.map(t=>t.hp),next.state.heroes.team.map(t=>t.hp))
 }
 assert.deepEqual(door,original)
 assert.throws(()=>step(play([]).final,['cover',0]))
})
test('B7.9d · card before cover, separate choices and no extra damage from previews',()=>{
 const s=step(door,['v',0]).state
 assert.equal(plan(s).pending,true)
 const [all,one]=compare(s).covers
 assert.ok(all.team[0].hp>one.team[0].hp)
 const a=step(s,['cover',0]).state
 for(const {forecast:f} of compare(a).choices){
  const next=step(step(a,f.move).state,end).state
  assert.equal(f.boss,next.heroes.boss)
  assert.equal(f.team[0].hp,next.heroes.team[0].hp)
  assert.equal(f.next?.handSize,next.heroes.hand.length)
 }
})
test('B7.9d · lethal fire at door cancels the choice and the strike',()=>{
 const s=structuredClone(door)
 s.heroes.boss=s.opening.boss=2
 s.heroes.fire=[2]
 assert.equal(plan(s).pending,false)
 assert.throws(()=>step(s,['cover','team']))
 assert.equal(forecast(s).finish,'fire')
 assert.equal(step(s,end).result.strike,null)
})
test('B7.9d · three legal outcomes from the same hand and exact replay',()=>{
 for(const [outcome,path] of Object.entries(endings)){
  const moves=toTurn29.concat(path),{final}=play(moves)
  assert.equal(final.outcome,outcome)
  assert.deepEqual(final,play(JSON.parse(JSON.stringify(moves))).final)
  assert.equal(plan(final),null)
  assert.throws(()=>step(final,end))
  const f=forecast(play(moves.slice(0,-1)).final)
  assert.equal(f.outcome,outcome)
  assert.equal(f.finish,outcome==='loss'?'strike':'counter')
 }
})
