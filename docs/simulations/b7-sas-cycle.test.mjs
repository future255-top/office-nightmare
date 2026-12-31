import test from 'node:test'
import assert from 'node:assert/strict'
import {sasEntry} from './b7-sas-fixture.mjs'
import {startSas} from './b7-sas-entry.mjs'
import {sasBattle,stepSasCycle as step,sasIntent,sasCost,rules,cycleRules,replaySas} from './b7-sas.mjs'

const end=['end'],entry=sasEntry(),elixir=sasEntry(['aegis','chronos','elixir'])
const log=(n,from=entry)=>({rules:cycleRules,entry:from,moves:Array.from({length:n},()=>['end'])})
const start=sasBattle(startSas(entry))
test('B7.5c · macro follows the original carrier while the main attack changes target',()=>{
 const {steps:[a,b,c]}=replaySas(log(3))
 assert.equal(a.state.opening.macro,2)
 assert.deepEqual(b.result.strike.forces,[6,6,9])
 assert.equal(b.state.opening.overflow,2)
 assert.equal(sasCost(b.state,'Volt-0'),2)
 assert.deepEqual(c.result.strike.forces,[12,0,3])
 assert.deepEqual([c.state.opening.macro,c.state.opening.overflow,c.state.opening.merged],[null,null,2])
 assert.equal(sasCost(c.state,'Volt-2'),1)
})
test('B7.5c · full direct block prevents the surcharge despite three HP lost to macro',()=>{
 const s=step(start,end).state
 s.heroes.team[2].shield=6
 const {state:a,result:r}=step(s,end)
 assert.deepEqual(r.loss,[6,6,3])
 assert.equal(r.interrupted,true)
 assert.equal(a.opening.overflow,null)
 assert.equal(sasIntent(a).canMerge,false)
 assert.equal(step(a,end).state.opening.merged,null)
})
test('B7.5c · blocked first hit leaves no macro and redirects do not transfer the old macro',()=>{
 const s=structuredClone(start)
 s.heroes.team[2].shield=13
 assert.equal(step(s,end).state.opening.macro,null)
 const third=replaySas(log(2)).final
 third.redirect=1
 assert.deepEqual(step(third,end).result.strike.forces,[0,12,3])
})
test('B7.5c · fallen carrier gives one record, target fallback, dead cards removed',()=>{
 const {final:s,steps}=replaySas(log(4))
 assert.deepEqual(steps.at(-1).result.warning,{name:'Celkový súčet',target:1,force:22})
 assert.deepEqual(s.opening.minions,[6,0])
 assert.deepEqual(s.heroes.hand,['a','g','u','r','d'])
 const {state:a,result:r}=step(s,end)
 assert.deepEqual(r.loss,[0,5,0])
 assert.deepEqual(a.heroes.hand,['v','d','g'])
 assert.deepEqual([a.opening.fatal,a.opening.minions,a.heroes.turn],[null,[0,0],6])
 assert.throws(()=>step(a,end))
 assert.throws(()=>step(a,['d','boss']))
})
test('B7.5c · two records, replayed warning and reduced strike after a real attack',()=>{
 const record=log(4,elixir)
 const {final:s,steps}=replaySas(record)
 assert.deepEqual(steps.at(-1).result.warning,{name:'Celkový súčet',target:2,force:28})
 assert.deepEqual(s.opening.life,[2,5,4])
 const move=['a','batch1']
 const a=step(s,move).state
 const b=step(a,end)
 assert.deepEqual(b.result.strike.forces,[0,0,22])
 record.moves.push(move,end)
 assert.deepEqual(replaySas(JSON.parse(JSON.stringify(record))).final,b.state)
 assert.deepEqual(s.opening.minions,[6,6])
})
test('B7.5c · phase changes on the next opening, a lethal fire tick cancels the strike',()=>{
 const s=structuredClone(start)
 s.heroes.boss=s.opening.boss=81
 const a=step(s,['a','boss']).state
 assert.equal(sasIntent(a).force,13)
 const b=step(a,end).state
 assert.equal(sasIntent(b).force,8)
 b.heroes.boss=b.opening.boss=2
 b.heroes.fire=[4]
 const {state,result}=step(b,end)
 assert.deepEqual([state.outcome,result.strike,result.warning,state.opening],['win',null,null,null])
 assert.deepEqual(state.heroes.hand,[])
 assert.throws(()=>step(state,end))
})
test('B7.5c · first-cycle and card-only logs keep separate bounds',()=>{
 assert.throws(()=>replaySas({...log(1),rules}))
 assert.throws(()=>replaySas({...log(2),warning:null}))
 assert.throws(()=>replaySas(log(6)))
 assert.throws(()=>step(start,['end',0]))
 assert.throws(()=>step(start,'end'))
})
