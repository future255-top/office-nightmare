import assert from 'node:assert/strict'
import test from 'node:test'
import {auditorEntry} from './b7-auditor-fixture.mjs'
import {startAuditor} from './b7-auditor-entry.mjs'
import {auditorBattle,stepAuditorCard} from './b7-auditor.mjs'
import {inspectHand,inspectAbility} from './b7-auditor-history.mjs'

const opening=auditorBattle(startAuditor(auditorEntry()))
function staged(turn,recent,findings){
 const s=structuredClone(opening)
 s.heroes.turn=turn
 Object.assign(s.opening,{turn,recent,findings})
 return s
}
test('B7.7b1 · same target-independent key, different lookback, no mutation or hidden deal',()=>{
 const s=staged(4,['Nox-2','a'],0),copy=structuredClone(s)
 const view=inspectHand(s)
 const shields=view.options.filter(x=>x.move[0]==='Nox-2')
 assert.equal(shields.length,3)
 for(const x of shields)assert.deepEqual([x.distance,x.source,x.added,x.forceChange],[2,'earlier-turn',1,4])
 assert.equal(inspectAbility(s,['a']).distance,1)
 assert.equal(inspectAbility(s,['r']).distance,null)
 assert.ok(!/"(hand|pile|rng|deck|discard)"/.test(JSON.stringify(view)))
 view.recent.length=0
 view.options[0].move[0]='fake'
 assert.deepEqual(s,copy)
 assert.throws(()=>inspectAbility(s,['Nox-2',3]))
})
test('B7.7b1 · a repeat can start the evidence count even at the findings cap',()=>{
 const s=staged(2,['a','r'],3)
 const first=inspectAbility(s,['a'])
 assert.deepEqual([first.distance,first.added,first.distinctHere,first.needed],[2,0,true,2])
 const a=stepAuditorCard(s,['a']).state
 const b=stepAuditorCard(a,['Nox-2',2]).state
 const third=inspectAbility(b,['r'])
 assert.deepEqual([third.needed,third.stripped],[0,[0,0,0]])
})
test('B7.7b1 · lethal card ends the inspection, without a pending report or shield loss',()=>{
 const s=staged(3,['a','r'],2)
 s.heroes.boss=s.opening.boss=1
 const hit=inspectAbility(s,['a'])
 assert.deepEqual([hit.endsFight,hit.findings,hit.forceChange,hit.stripped],[true,null,null,null])
 assert.equal(inspectHand(stepAuditorCard(s,['a']).state),null)
})
