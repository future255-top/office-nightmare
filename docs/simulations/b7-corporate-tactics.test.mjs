import test from 'node:test'
import assert from 'node:assert/strict'
import {corporateEntry} from './b7-corporate-fixture.mjs'
import {replayCorporate,cycleRules,stepCorporateCycle as step} from './b7-corporate.mjs'
import {compareRisk,protocolOptions} from './b7-corporate-tactics.mjs'
const entry=corporateEntry(),end=['end']
const play=moves=>replayCorporate({rules:cycleRules,entry,moves}).final
const risk=play([['A'],['Volt-0'],end,['d'],['Volt-1']])
const third=step(step(risk,['v',0]).state,end).state

test('B7.9c1 · spending the last point protects one ally, exposes others and raises later KPI',()=>{
 const {baseline,choices}=compareRisk(risk)
 assert.deepEqual([baseline.energy,baseline.loss,baseline.nextKpi],[1,[0,0,14],0])
 const shield=choices.find(c=>c.moves[0][1]===0)
 assert.deepEqual([shield.energy,shield.loss,shield.nextKpi],[0,[0,8,8],2])
 assert.deepEqual(shield.hpDelta,[0,-8,6])
 assert.equal(shield.changesToArea,true)
 assert.equal(compareRisk(third),null)
 assert.equal(protocolOptions(risk),null)
})
test('B7.9c1 · Volt can break the protocol with one ultimate or two regular cards',()=>{
 const before=structuredClone(third),plans=protocolOptions(third)
 assert.deepEqual([plans.baseline.missing,plans.baseline.ward,plans.baseline.nextKpi],[18,11,2])
 for(const moves of [[['!2']],[['Volt-0'],['Volt-1']],[['Volt-1'],['Volt-0']]]){
  const found=plans.interruptions.find(t=>JSON.stringify(t.moves)===JSON.stringify(moves))
  assert.ok(found)
  assert.deepEqual([found.missing,found.ward,found.nextKpi],[0,0,0])
 }
 assert.deepEqual(third,before)
 assert.ok(!/"(hand|pile|discard|rng|deck)"/.test(JSON.stringify(plans)))
})
test('B7.9c1 · an adequate first dose requires no extra action and a lethal dose cancels the protocol',()=>{
 const s=structuredClone(third)
 s.heroes.boss=s.opening.boss=s.opening.before-15
 s.heroes.fire=[3,5]
 const p=protocolOptions(s)
 assert.deepEqual([p.baseline.tick,p.baseline.interrupted,p.checked],[3,true,0])
 assert.deepEqual(s.heroes.fire,[3,5])
 s.heroes.boss=s.opening.boss=2
 const q=protocolOptions(s)
 assert.deepEqual([q.baseline.outcome,q.baseline.interrupted,q.checked],['win',null,0])
})
