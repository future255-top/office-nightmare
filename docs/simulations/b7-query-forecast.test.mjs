import test from 'node:test'
import assert from 'node:assert/strict'
import {queryEntry,toTurn19,endings} from './b7-query-endings.mjs'
import {reserveEntry} from './b7-query-fixture.mjs'
import {fightRules,replayQuery,stepQueryFight} from './b7-query.mjs'
import {forecastQuery as forecast} from './b7-query-forecast.mjs'

const end=['end']
const entry=queryEntry()
const run=(moves,start=entry)=>replayQuery({rules:fightRules,entry:start,moves}).final

test('B7.4d1 · JOIN splits the weakened pool once and leaves the paid hand intact',()=>{
 const s=run([]),before=structuredClone(s)
 const f=forecast(s)
 assert.deepEqual(f.strike.forces,[11,0,11])
 assert.deepEqual(f.team.map(t=>t.lost),[11,0,11])
 assert.equal(f.nextIntent.name,'DELETE')
 f.strike.target.pop()
 f.nextIntent.target.pop()
 assert.deepEqual(s,before)
 const weakened={...s,opening:{...s.opening,weak:true},redirect:1}
 assert.deepEqual(forecast(weakened).strike.forces,[9,0,10])
})

test('B7.4d1 · protecting the DELETE target preserves a slot without exposing the draw',()=>{
 const s=run([end]),before=structuredClone(s)
 const f=forecast(s,['v',2]),missed=forecast(s,['v',0])
 assert.deepEqual([f.team[2].blocked,f.interrupted,f.next.handSize,f.next.deleted],[8,true,5,false])
 assert.deepEqual([missed.interrupted,missed.next.handSize,missed.next.deleted],[false,4,true])
 JSON.stringify([f,missed],(k,v)=>{
  assert.ok(!/^(hand|pile|deck|removed|discard|rng|state|opening|heroes|economy|ticket)$/.test(k))
  return v
 })
 assert.deepEqual(s,before)
 const after=stepQueryFight(s,end).state
 assert.throws(()=>forecast(after,[after.removed,0]))
})

test('B7.4d1 · ROLLBACK distinguishes two consecutive hits from a gap and a burning tick',()=>{
 const hex=reserveEntry('Hex')
 const first=run([end,end,['Hex-0']],hex)
 const a=forecast(first,['Hex-3'])
 const b=forecast(stepQueryFight(first,['h']).state,['Hex-3'])
 assert.deepEqual([a.actionLoss,a.interrupted,a.healed,a.boss],[5,true,0,146])
 assert.deepEqual([b.actionLoss,b.interrupted,b.healed,b.tick,b.boss],[5,false,10,5,151])
 assert.equal(forecast(first).actionLoss,0)
})

test('B7.4d1 · three endings from the same real turn 19, including simultaneous defeat',()=>{
 for(const [outcome,tail] of Object.entries(endings)){
  const s=run(toTurn19.concat(tail.slice(0,-1)))
  const f=forecast(s,tail.at(-1))
  assert.deepEqual([f.outcome,f.finish,f.next,f.nextIntent],
   [outcome,{win:'card',loss:'strike',draw:'counter'}[outcome],null,null])
  const actual=run(toTurn19.concat(tail))
  assert.deepEqual(f.team.map(t=>t.hp),actual.heroes.team.map(t=>t.hp))
  assert.equal(f.boss,actual.heroes.boss)
  assert.throws(()=>forecast(actual),/skončil/)
 }
})
