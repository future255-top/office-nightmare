import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dealt,outcome} from '../../v2/live/combat.mjs'
import {afterHydra,fight} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'
import {compareTurn,loadModels,probes,recordTurns} from './b4-turns.mjs'

function play(seed,team=0,prize=''){
 const run=prize?rewardEntries(afterHydra(seed).reward,team).runs[prize]:dealt(seed,'Elixir')
 return recordTurns(run,fight(run).moves).turns
}
const examples=Object.fromEntries(probes().map(({label,run,reference})=>
 [label,recordTurns(run,reference.moves)]))

test('Only complete legal replays are accepted. Inputs exclude predictions, deck, RNG and save data',()=>{
 const run=dealt(1,'Elixir'),before=structuredClone(run),{moves,s}=fight(run)
 const first=recordTurns(run,moves)
 assert.deepEqual(first.final,s)
 assert.deepEqual(recordTurns(run,moves),first)
 assert.deepEqual(run,before)
 const initial=first.turns[0].frames[0]
 assert.equal(initial.cast,null)
 assert.deepEqual(Object.keys(initial.state).sort(),['before','boss','e','life','openingLife','prev','sh','turn','ward','weak'])
 assert.deepEqual(Object.keys(initial.effects).sort(),['lastActor','perBlock','redirect','reflectCap','tick','weakPower'])
 assert.throws(()=>{initial.state.life[1]=0},TypeError)
 assert.throws(()=>{initial.effects.tick=100},TypeError)
 assert.throws(()=>recordTurns(run,moves.slice(0,-1)),/Incomplete/)
 assert.throws(()=>recordTurns(run,[...moves,['end']]),/after combat/)
 assert.throws(()=>recordTurns(run,[['!0']]),/Invalid action/)
 assert.throws(()=>recordTurns({...run,s:{...run.s,turn:2}},moves),/initial deal/)
 assert.deepEqual(run,before)
})

test('Hydra applies the first fire dose before deciding whether to restore the ward',()=>{
 for(const [seed,start,hp,fire,ward] of [[2,44,33,5,11],[13,41,26,4,0]]){
  const {frames,result}=play(seed)[2]
  assert.equal(frames[0].state.boss,start)
  assert.equal(frames.at(-1).state.boss,hp)
  assert.equal(result.tick,fire)
  assert.equal(result.interrupted,ward===0)
  assert.equal(result.after.ward,ward)
  assert.equal(result.after.boss,hp-fire)
 }
})

test('Overtime remembers the actual Pressure target. A swap records the slot, spell, caster and recipient',()=>{
 const turns=play(1,0,'*g'),guard=turns[3]
 assert.deepEqual(guard.frames[0].intent.target,[1])
 assert.equal(guard.frames[0].state.prev,null)
 assert.deepEqual(guard.result.strike.target,[0])
 assert.equal(guard.result.after.prev,0)
 assert.equal(turns[4].frames[0].state.prev,0)
 const frame=play(1,0,'*h')[2].frames[1]
 assert.deepEqual(frame.cast,{key:'h',id:'C',actor:2,aim:0})
 assert.equal(frame.intent.signer,2)
 assert.equal(frame.effects.lastActor,2)
})

test('Healing never retargets Pressure or hides damage from the preceding turn',()=>{
 const {frames,result}=play(1,2,'+v')[9]
 assert.deepEqual(frames.at(-1).state.openingLife,[6,5,3])
 assert.deepEqual(frames.at(-1).state.life,[8,10,5])
 assert.deepEqual(result.strike.target,[0])
 assert.deepEqual(result.loss,[8,0,0])
 const regen=play(1,1,'+a')
 assert.deepEqual(regen[2].result.after.life,[11,20,8])
 assert.deepEqual(regen[3].frames[0].state.openingLife,[12,20,8])
})

test('A direct kill gets no reply. Lethal fire cancels it. Surviving fire precedes blocks and returns',()=>{
 const direct=play(1).at(-1)
 assert.equal(direct.frames.at(-1).intent,null)
 assert.equal(direct.result,null)
 const fire=play(1,0,'+v').at(-1)
 assert(fire.frames.at(-1).intent)
 assert.equal(fire.result.strike,null)
 assert.equal(fire.result.tick,4)
 assert.equal(fire.result.outcome,'win')
 const {frames,result:r}=play(13,2,'+v')[1]
 assert.equal(frames.at(-1).state.boss,128)
 assert.deepEqual(r.blocked,[5,5,5])
 assert.deepEqual([r.tick,r.fullBlocks,r.echo,r.reflected,r.after.boss],[5,3,12,7,104])
})

test('Fixed deals distinguish card order, last energy, the 68 HP boundary and a reflected draw',()=>{
 const wg=examples['signature-wg'],gw=examples['signature-gw']
 assert.deepEqual(wg.turns[5].result.strike.forces,[16,8,8])
 assert.deepEqual(gw.turns[5].result.strike.forces,[8,8,16])
 assert.deepEqual([outcome(wg.final),outcome(gw.final)],['win','loss'])
 assert.deepEqual(examples['overtime-one'].turns[4].result.loss,[0,9,0])
 assert.deepEqual(examples['overtime-zero'].turns[4].result.loss,[5,0,5])
 const phase=examples.phase.turns
 assert.deepEqual(phase[4].result.strike.forces,[5,5,5])
 assert.equal(phase[5].frames[0].state.before,68)
 assert.equal(phase[5].frames[0].intent.phase,2)
 const draw=examples.draw.turns.at(-1).result
 assert.deepEqual([draw.reflected,draw.after.boss,draw.outcome],[4,0,'draw'])
})

// Explicit path during the handoff. Enable automatically once B4.1 lands.
const dir=process.env.B4_MODELS??fileURLToPath(new URL('./b4/',import.meta.url))
if(process.env.B4_MODELS||['hydra','keeper'].some(id=>existsSync(dir+'/'+id+'.mjs'))){
 const [hydra,keeper]=await loadModels(dir)
 test('Both models agree with the unmodified cases. Six injected errors fail at the right decision',()=>{
  for(const [label,{turns}] of Object.entries(examples))
   for(const turn of turns)compareTurn(keeper,turn,label)
  const cases=[
   [keeper,play(1,2,'+v')[9],'action 2',{intent:(s,e)=>keeper.intent({...s,openingLife:s.life},e)}],
   [hydra,play(13)[2],'resolution',{resolve:(s,e)=>{
    const r=hydra.resolve(s,e)
    r.after.ward=11
    return r
   }}],
   [keeper,play(1,0,'+v')[9],'resolution',{resolve:(s,e)=>keeper.resolve(s,{...e,tick:0})}],
   [keeper,play(13,2,'+v')[1],'resolution',{resolve:(s,e)=>keeper.resolve(s,{...e,perBlock:0})}],
   [keeper,play(1,0,'*g')[3],'action 1',{intent:(s,e)=>keeper.intent(s,{...e,redirect:null})}],
   [keeper,examples.phase.turns[4],'action 2',{intent:(s,e)=>keeper.intent({...s,before:s.boss},e)}]
  ]
  for(const [model,turn,point,change] of cases){
   compareTurn(model,turn,'baseline')
   assert.throws(()=>compareTurn({...model,...change},turn,'altered'),
    error=>error.cause?.code==='ERR_ASSERTION'&&error.message.includes('turn '+turn.turn+' · '+point))
  }
 })
}
