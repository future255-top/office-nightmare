import test from 'node:test'
import assert from 'node:assert/strict'
import {corporateEntry} from './b7-corporate-fixture.mjs'
import {corporateIntent as plan,stepCorporateCard as step,rules,replayCorporate} from './b7-corporate.mjs'

const entry=corporateEntry(),play=moves=>replayCorporate({rules,entry,moves}).final
test('B7.9b · order changes the signer at identical energy, HP and shields',()=>{
 const a=play([['Volt-0'],['Oracle-2']]),b=play([['Oracle-2'],['Volt-0']])
 assert.deepEqual([a.heroes.boss,a.heroes.energy,a.heroes.team],[b.heroes.boss,b.heroes.energy,b.heroes.team])
 assert.deepEqual([plan(a).target,plan(b).target],[[1],[2]])
})
test('B7.9b · guard takes the hit, caster is recorded instead of shield recipient',()=>{
 const s=play([['A'],['Volt-2',1]])
 assert.deepEqual([s.guard.slot,s.lastActor,plan(s).target,plan(s).record],[1,2,[0],2])
 assert.throws(()=>step(s,['Volt-2',1]))
 assert.equal(plan(s).record,2)
})
test('B7.9b · confirmed ultimate signs, preview leaves actor untouched',()=>{
 const s=play([['Volt-0']])
 s.heroes.charge=6
 const a=step(s,['!0']).state
 assert.deepEqual([plan(s).record,plan(a).record,a.previousHero],[2,0,null])
 assert.equal(a.heroes.usedBy,'aegis')
 assert.throws(()=>step(a,['!1']))
})
test('B7.9b · no end, stale key, forged actor or door choice in card log',()=>{
 for(const move of [['end'],['g'],['Volt-2',3],['cover',0],['!0']])assert.throws(()=>play([move]))
 assert.throws(()=>replayCorporate({rules,entry,moves:[],lastActor:1}))
})
