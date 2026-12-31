import test from 'node:test'
import assert from 'node:assert/strict'
import {endingEntry,toTurn23,endings} from './b7-sas-endings.mjs'
import {cycleRules,fightRules,rules,replaySas,stepSasFight as step,sasIntent} from './b7-sas.mjs'

const entry=endingEntry()
const end=['end']
const play=(moves,version=fightRules)=>replaySas(JSON.parse(JSON.stringify({rules:version,entry,moves})))
const health=s=>s.heroes.team.map(t=>t.hp)

test('B7.5d · earned turn 23, same 1 HP and hand, three outcomes',()=>{
 const s=play(toTurn23).final
 assert.deepEqual([s.heroes.turn,health(s),s.heroes.boss,s.heroes.hand],[23,[0,0,1],6,['d','g','v']])
 assert.deepEqual(sasIntent(s).forces,[0,0,18])
 for(const [name,tail] of Object.entries(endings)){
  const {final,steps}=play(toTurn23.concat(tail)),last=steps.at(-1)
  assert.deepEqual([final.outcome,final.opening,sasIntent(final),final.heroes.hand],[name,null,null,name==='win'?['v']:[]])
  assert.deepEqual(health(final),[0,0,Number(name==='win')])
  assert.equal(final.heroes.boss,name==='loss'?6:0)
  if(name==='win')assert.equal(last.result,null)
  if(name==='draw')assert.deepEqual([last.result.blocked,last.result.reflected,last.result.loss],
   [[0,0,15],7,[0,0,1]])
  for(const m of [end,['d','boss']])assert.throws(()=>step(final,m),/skončil/)
 }
})

test('B7.5d · restore through each decision, including reshuffles, deaths and the last reflection',()=>{
 const moves=toTurn23.concat(endings.draw)
 const {initial,steps,final}=play(moves)
 for(let n=0;n<=moves.length;n++){
  const saved=play(moves.slice(0,n)).final
  assert.deepEqual(saved,n?steps[n-1].state:initial)
  assert.deepEqual(moves.slice(n).reduce((s,m)=>step(s,m).state,saved),final)
 }
})

test('B7.5d · phase change occurs after the announced attack, all cycles clear marks',()=>{
 const responses=play(toTurn23).steps.filter(x=>x.result)
 const at=responses[13]
 assert.deepEqual([responses[12].state.heroes.boss,at.result.strike.phase,at.state.heroes.boss,
  sasIntent(at.state).phase,at.result.warning.force],[85,1,76,2,25])
 for(const n of [5,10,15,20]){
  const s=responses[n-1].state,o=s.opening
  assert.deepEqual([o.macro,o.overflow,o.merged,o.minions,o.fatal],[null,null,null,[0,0],null])
  assert.deepEqual(sasIntent(s).playerTargets,['boss'])
  assert.equal(sasIntent(s).force,n<15?13:16)
 }
 const s=play([]).final
 s.opening.before=s.opening.boss=s.heroes.boss=80
 assert.equal(sasIntent(s).phase,2)
})

test('B7.5d · old records retain bounds and cannot supply state or invent a result',()=>{
 const ends=toTurn23.flatMap(([k],i)=>k==='end'?[i+1]:[])
 const five=toTurn23.slice(0,ends[4])
 assert.deepEqual(play(five,cycleRules),play(five))
 assert.throws(()=>play(five.concat([end]),cycleRules),/cyklus/)
 assert.throws(()=>play([end],rules))
 assert.throws(()=>play([],null))
 assert.throws(()=>replaySas({rules:fightRules,entry,moves:[],outcome:'win'}))
 assert.throws(()=>play(toTurn23.concat([['end','boss']])))
})
