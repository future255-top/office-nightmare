import test from 'node:test'
import assert from 'node:assert/strict'
import {corporateEntry} from './b7-corporate-fixture.mjs'
import {corporateIntent as plan,stepCorporateCycle as step,cycleRules,rules,replayCorporate} from './b7-corporate.mjs'
const entry=corporateEntry(),end=['end'],first=[['A'],['Volt-0'],end]
const play=moves=>replayCorporate({rules:cycleRules,entry,moves}).final

test('B7.9c · Aegis guards Volt, held energy keeps the recorded single target',()=>{
 const s=play(first)
 assert.deepEqual(s.opening.life,[41,30,30])
 assert.deepEqual([s.lastActor,s.opening.record,plan(s).target],[null,2,[2]])
 const a=step(s,['d']).state
 assert.deepEqual(plan(a).target,[2])
 assert.equal(step(a,end).state.opening.kpi,0)
})
test('B7.9c · zero energy expands the hit and failed protocol retains KPI',()=>{
 const s=play(first.concat([['d'],['Volt-1'],['v',0]]))
 assert.deepEqual([plan(s).target,plan(s).force,plan(s).nextKpi],[[0,1,2],8,2])
 const t=step(s,end).state,a=step(t,end).state
 assert.deepEqual([t.opening.kpi,plan(t).missing,t.opening.record],[2,18,null])
 assert.deepEqual([a.heroes.ward,plan(a).force],[11,20])
 assert.throws(()=>step(a,end))
})
test('B7.9c · preview includes just one fire dose at the 17/18 boundary',()=>{
 for(const delta of [17,18]){
  const s=play(first.concat([end]))
  s.heroes.fire=[3,4]
  s.heroes.boss=s.opening.boss=s.opening.before-delta+3
  const p=plan(s),{state,result}=step(s,end)
  assert.deepEqual(result.strike,p)
  assert.equal(p.missing,18-delta)
  assert.equal(result.interrupted,delta===18)
  assert.equal(state.heroes.ward,delta===18?0:11)
  assert.deepEqual(state.heroes.fire,[4])
 }
})
test('B7.9c · restoring a cycle cannot extend card-only or three-turn logs',()=>{
 const log={rules:cycleRules,entry,moves:first.concat([end,end])}
 assert.deepEqual(replayCorporate(JSON.parse(JSON.stringify(log))).final,play(log.moves))
 assert.throws(()=>replayCorporate({...log,rules}))
 assert.throws(()=>replayCorporate({...log,kpi:0}))
 assert.throws(()=>play(log.moves.concat([end])))
})
