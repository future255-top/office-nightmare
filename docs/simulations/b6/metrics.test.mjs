import test from 'node:test'
import assert from 'node:assert/strict'
import {measureBattle,pairImpact} from './metrics.mjs'
import {earned,party,hit,json} from './challenge-fixtures.mjs'
import {beginLoadoutBattle,resolveLoadoutCard} from './effects.mjs'
import {bossIds} from './fragments.mjs'

test('QA5 · actual action stream, skipped opportunity, capped damage and no double credit',()=>{
 const s=earned('corporate',[],['keeper','inbox','query'])
 const b=beginLoadoutBattle(s,party,{boss:10,ward:1,hand:['a'],pile:['d']})
 const one=resolveLoadoutCard(s,b,'a',[hit(9)])
 const samples=[{step:b,eligible:['inbox']},{step:one}]
 const before=json(samples)
 const r=measureBattle(s,samples)
 assert.equal(r.inbox.windows,1)
 assert.equal(r.inbox.missed,1)
 assert.equal(r.inbox.used,0)
 assert.equal(r.keeper.energy,1)
 assert.equal(r.query.damage,2)
 assert.deepEqual(r.query.together,['keeper'])
 assert.equal(r.query.paired,null)
 assert.equal(r.sas.equipped,false)
 assert.deepEqual(json(samples),before)
 assert.throws(()=>measureBattle(s,[...samples,{step:one}]))
 assert.throws(()=>measureBattle(s,[{step:one}]))
 assert.throws(()=>measureBattle(s,[{step:b,eligible:['sas']}]))
})
// Explicit activation schema probes, not gameplay results.
const fixtures=[
 [{power:4,absorbed:1,damage:3},'damage',3],
 [{energy:1},'energy',1],
 [{outgoing:'a',incoming:'g'},'exchanged',1],
 [{shares:[{amount:2},{amount:1}],shield:3},'shield',3],
 [{power:3,damage:1},'damage',1],
 [{effect:'surcharge'},'penalty','surcharge'],
 [{key:'d',shield:2},'carried',1],
 [{shield:2,targets:party},'shield',6],
 [{drawn:['a','g']},'drawn',2],
 [{from:'ember',to:'aegis',amount:4},'moved',4]
]
for(const [i,id] of bossIds.entries())test('QA5 · activation '+id,()=>{
 const s=earned('corporate',[],[id])
 const [event,key,expected]=fixtures[i]
 const step=beginLoadoutBattle(s,party)
 step.state.fragments[0].triggeredAt=1
 step.activations=[{id,turn:1,...event}]
 const r=measureBattle(s,[{step,eligible:[id]}])[id]
 assert.equal(r[key],expected)
 assert.equal(r.missed,0)
 assert.equal(r.used,1)
 if(id==='corporate')assert.equal(r.shield,0)
 if(id==='sas')assert.equal(r.energy,0)
})
test('QA5 · negative marginal effects, reject different pair or several slot changes',()=>{
 const actual={pair:'P1',selected:['sas','keeper'],loss:8,healed:2,energyGained:4,spent:3,damage:10}
 const control={...actual,selected:['keeper'],loss:6,healed:0,spent:4,damage:11}
 const expected={damage:-1,healed:2,protection:-2,energyGained:0,energySaved:1}
 assert.deepEqual(pairImpact('sas',actual,control),expected)
 const s=earned('corporate',[],actual.selected)
 const step=beginLoadoutBattle(s,party)
 assert.deepEqual(measureBattle(s,[{step}],{sas:{actual,control}}).sas.paired,expected)
 assert.throws(()=>pairImpact('sas',actual,{...control,pair:'P2'}))
 assert.throws(()=>pairImpact('sas',actual,{...control,selected:[]}))
})
