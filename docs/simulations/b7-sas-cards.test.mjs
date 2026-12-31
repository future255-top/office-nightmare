import test from 'node:test'
import assert from 'node:assert/strict'
import {sasEntry} from './b7-sas-fixture.mjs'
import {startSas} from './b7-sas-entry.mjs'
import {sasBattle,stepSasCard as step,sasIntent,sasCost,rules,replaySas} from './b7-sas.mjs'
import {stage} from './b7-sas-cards-check.mjs'

const entry=sasEntry(),first=sasBattle(startSas(entry))
test('B7.5b · only the marked owner pays and charges the extra point',()=>{
 const s=stage(first,3,1)
 s.heroes.energy=2
 assert.equal(sasCost(s,'Volt-0'),1)
 assert.equal(sasCost(s,'a'),2)
 const {state,hits}=step(s,['a','boss'])
 assert.deepEqual(hits.map(h=>h.lost),[10,1])
 assert.deepEqual([state.heroes.energy,state.heroes.charge],[0,2])
 assert.equal(s.heroes.energy,2)
 s.heroes.energy=1
 assert.throws(()=>step(s,['a','boss']))
 s.heroes.round.discount='a'
 assert.equal(sasCost(s,'a'),1)
 assert.equal(step(s,['a','boss']).state.heroes.energy,0)
})
test('B7.5b · ultimates keep their price, extra hits stop on a destroyed record',()=>{
 const s=stage(first,3,1)
 s.heroes.charge=6
 assert.equal(step(s,['!1','boss']).price,2)
 const late=stage(first,5,0)
 late.heroes.charge=6
 const {state,hits}=step(late,['!2','batch2'])
 assert.deepEqual(hits.map(h=>h.lost),[6])
 assert.equal(state.heroes.boss,160)
 assert.deepEqual(state.opening.minions,[6,0])
 assert.throws(()=>step(late,['!0','batch1']))
})
test('B7.5b · warning drops after each kill, no overflow to another target',()=>{
 const s=stage(first,5,0)
 assert.equal(sasIntent(s).force,28)
 const {state:a,hits}=step(s,['a','batch1'])
 assert.equal(hits[0].excess,4)
 assert.equal(sasIntent(a).force,22)
 assert.throws(()=>step(a,['Volt-0','batch1']))
 const b=step(a,['Volt-0','batch2']).state
 assert.equal(sasIntent(b).force,16)
 assert.deepEqual(sasIntent(b).playerTargets,['boss'])
 assert.equal(b.heroes.boss,160)
 assert.deepEqual(s.opening.minions,[6,6])
})
test('B7.5b · independent passive damage stays on the boss',()=>{
 const s=stage(first,5,0)
 s.heroes.energy=1
 const {hits,state}=step(s,['a','batch2'])
 assert.deepEqual(hits.map(h=>[h.target,h.lost]),[['batch2',6],['boss',1]])
 assert.equal(state.heroes.boss,159)
})
test('B7.5b · a chain spends once and never switches targets',()=>{
 const s=stage(first,5,0)
 const h=s.heroes,i=h.pile.indexOf('Volt-1')
 ;[h.hand[0],h.pile[i]]=[h.pile[i],h.hand[0]]
 const {hits,state,price}=step(s,['Volt-1','batch1'])
 assert.deepEqual(hits.map(h=>h.lost),[4,2])
 assert.equal(state.heroes.charge,price)
 assert.equal(state.heroes.boss,160)
})
test('B7.5b · replay starts from a verified entry and rejects invented targets and status',()=>{
 const log={rules,entry,moves:[['a','boss'],['Volt-0','boss']]}
 const {final}=replaySas(JSON.parse(JSON.stringify(log)))
 assert.equal(final.heroes.boss,143)
 assert.throws(()=>replaySas({...log,macro:1}))
 for(const move of [['end'],['a'],['a','batch1'],['a','boss',0],['g','batch1'],['cleanse',0],['!3']])
  assert.throws(()=>step(first,move))
})
