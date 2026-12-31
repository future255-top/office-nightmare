import test from 'node:test'
import assert from 'node:assert/strict'
import {doorEntry,toDoor} from './b7-corporate-door-fixture.mjs'
import {doorPlans} from './b7-corporate-door.mjs'
import {replayCorporate,fightRules,stepCorporateFight as step} from './b7-corporate.mjs'

const {initial,final:s}=replayCorporate({rules:fightRules,entry:doorEntry(),moves:toDoor})
test('B7.9d1 · choosing Aegis before Shelter grants the extra three points that keep her alive',()=>{
 const copy=structuredClone(s),plans=doorPlans(s)
 assert.deepEqual(plans.immediate.map(p=>p.choice),['team',0,1,2])
 const shelter=plans.actions.find(a=>a.move[0]==='Nox-2'&&a.move[1]===1)
 const before=shelter.before.find(p=>p.choice===1)
 const after=shelter.after.find(p=>p.choice===1)
 assert.deepEqual([before.force,after.force,before.shield[1],after.shield[1]],[28,28,5,8])
 assert.deepEqual([before.hp,after.hp],[[2,0,17],[2,3,17]])
 assert.deepEqual([before.fallen,after.fallen],[['aegis'],[]])
 assert.equal(before.energy,after.energy)
 assert.deepEqual(s,copy)
 assert.ok(!/"(hand|rng|deck|discard|pile)"/.test(JSON.stringify(plans)))
})
test('B7.9d1 · selecting Nox and redirecting to Aegis preserves both identities',()=>{
 const guard=doorPlans(s).actions.find(a=>a.move[0]==='A')
 const solo=guard.before.find(p=>p.choice===2),all=guard.before.find(p=>p.choice==='team')
 assert.deepEqual(solo.target,['aegis'])
 assert.deepEqual(solo.hp,[2,6,17])
 assert.deepEqual(all.target,['chronos','aegis','nox'])
 assert.equal(doorPlans(step(s,['cover',0]).state),null)
 assert.equal(doorPlans(initial),null)
})
test('B7.9d1 · killing the boss first leaves no cover command, a confirmed choice still costs no energy',()=>{
 const low=structuredClone(s)
 low.heroes.boss=low.opening.boss=1
 const hit=doorPlans(low).actions.find(a=>a.move[0]==='d')
 assert.equal(hit.before.length,1)
 assert.deepEqual(hit.before[0].moves,[['d']])
 assert.equal(hit.before[0].choice,null)
 assert.ok(hit.after.every(a=>a.energy===hit.before[0].energy&&a.outcome==='win'&&!a.target.length))
 low.heroes.fire=[2]
 assert.equal(doorPlans(low),null)
})
