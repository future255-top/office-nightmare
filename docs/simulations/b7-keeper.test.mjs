import test from 'node:test'
import assert from 'node:assert/strict'
import {beforeKeeperDraw,hydraSteps,testKeeper} from '../../v2/live/replay.mjs'
import {afterHydra,fight,keeperControls} from './b4-controls.mjs'
import {loadModels,probes} from './b4-turns.mjs'
import {rules as hydraRules} from './b7-hydra.mjs'
import {rules as entryRules} from './b7-keeper-entry.mjs'
import {keeperIntent,replayKeeper,rules,startKeeperFight,stepKeeper} from './b7-keeper.mjs'
import {checkKeeper,compareKeeper,fightRecord} from './b7-keeper-fight-check.mjs'

const [,v21]=await loadModels()
const reload=x=>JSON.parse(JSON.stringify(x))
const team=['aegis','chronos','ember']
const hydra47={rules:hydraRules,seed:47,rescue:'elixir',moves:hydraSteps.map(k=>[k])}
const entry47={rules:entryRules,hydra:hydra47,team,reward:{kind:'II',key:'a'}}
const draw={rules,entry:entry47,moves:[...beforeKeeperDraw,'end'].map(k=>[k])}
const moves=text=>text.split(' ').map(item=>{
 const [key,aim]=item.split('_')
 return aim===undefined?[key]:[key,Number(aim)]
})
function play(seed,key,line){
 const {hydra}=afterHydra(seed)
 const entry={rules:entryRules,team,reward:{kind:'II',key},
  hydra:{rules:hydraRules,seed,rescue:'elixir',moves:hydra.moves}}
 return replayKeeper({rules,entry,moves:moves(line)}).final
}

test('B7.1c · deal 47 ends in one simultaneous knockout on turn nine, with no new deal',()=>{
 const input=reload(draw)
 const sim=replayKeeper(input,v21)
 assert.deepEqual(input,draw)
 checkKeeper(testKeeper(0),draw,v21,sim)
 const before=sim.steps.at(-2).state
 assert.deepEqual([before.heroes.turn,before.heroes.boss,before.heroes.team.map(h=>h.hp)],[9,4,[1,0,0]])
 const {result,state}=sim.steps.at(-1)
 assert.deepEqual(result.blocked,[9,0,0])
 assert.deepEqual(result.loss,[1,0,0])
 assert.deepEqual([result.tick,result.echo,result.reflected],[0,0,4])
 assert.deepEqual([state.outcome,state.heroes.boss,state.heroes.team.map(h=>h.hp)],['draw',0,[0,0,0]])
 assert.equal(state.rng,before.rng)
 assert.deepEqual(state.heroes.hand,[])
 assert.equal(state.opening,null)
 assert.equal(keeperIntent(state),null)
 assert.throws(()=>stepKeeper(state,['end']),/skončil/)
 assert.deepEqual(startKeeperFight(reload(draw.entry)),sim.initial)
})

test('B7.1c · replay a prefix inside the final turn without mutating it or charging twice',()=>{
 const prefix=replayKeeper({...draw,moves:draw.moves.slice(0,-1)}).final
 const copy=reload(prefix)
 const step=stepKeeper(copy,['end'])
 assert.deepEqual(copy,prefix)
 assert.deepEqual(step,replayKeeper(draw).steps.at(-1))
 assert.equal(keeperIntent(prefix).name,'Časová pečiatka')
 assert.equal(keeperIntent(prefix,v21).name,'Posledný podpis')
})

test('B7.1c · phase stays fixed at exactly 68 HP until the next announcement',()=>{
 const s=play(1,'p','h a p end u !0 end a h v_1 end u')
 assert.deepEqual([s.opening.before,s.heroes.boss,keeperIntent(s).phase],[83,68,1])
 const {state,result}=stepKeeper(s,['end'])
 assert.equal(result.strike.force,15)
 assert.equal(keeperIntent(state).phase,2)
 assert.equal(keeperIntent(state).force,12)
 assert.equal(state.lastActor,null)
 assert.ok(!keeperIntent(state).target.includes(result.strike.target[0]))
})

test('B7.1c · a targeted shield marks the caster, not the protected ally',()=>{
 const state=play(1,'a','a h p end u !0 end a h v_1')
 assert.equal(state.heroes.team[1].shield,8)
 assert.equal(keeperIntent(state).signer,0)
 assert.deepEqual(keeperIntent(state).forces,[16,8,8])
})

test('B7.1c · tier II weakening and the energy loan use B2 values and expire after one turn',()=>{
 const weak=play(1,'w','h a w')
 assert.equal(keeperIntent(weak).force,11)
 assert.equal(stepKeeper(weak,['end']).state.opening.weak,false)
 const loan=play(11,'r','h v d end u !0 end g h end u a p end a h end v r')
 assert.deepEqual([loan.heroes.energy,loan.loan,keeperIntent(loan).signer],[5,1,1])
 const {state}=stepKeeper(loan,['end'])
 assert.deepEqual([state.heroes.energy,state.loan,state.lastActor],[3,0,null])
})

test('B7.1c · a burn, three full blocks, echo and reflection resolve only once',()=>{
 const before=play(5,'a','u v d end a h w end !0 p v')
 const {state,result}=stepKeeper(before,['end'])
 assert.deepEqual([result.tick,result.fullBlocks,result.echo,result.reflected],[5,3,12,8])
 assert.deepEqual([before.heroes.boss,state.heroes.boss],[101,76])
 assert.equal(state.perBlock,0)
 assert.equal(state.heroes.round.reflect,false)
})

test('B7.1c · v21 probes reproduce the signature reversal and overtime with one vs zero energy',()=>{
 const samples={}
 for(const {label,run,reference} of probes()){
  if(!['signature-wg','signature-gw','overtime-one','overtime-zero'].includes(label))continue
  const record=fightRecord(run,afterHydra(run.seed).hydra.moves,reference.moves)
  const sim=replayKeeper(record,v21)
  checkKeeper(run,record,v21,sim)
  samples[label]=sim
 }
 const strike=(id,turn)=>samples[id].steps.filter(step=>step.result)[turn-1].result.strike
 assert.equal(strike('signature-wg',6).signer,0)
 assert.equal(strike('signature-gw',6).signer,2)
 assert.equal(samples['signature-wg'].final.outcome,'win')
 assert.equal(samples['signature-gw'].final.outcome,'loss')
 assert.deepEqual(strike('overtime-one',5).forces,[0,9,0])
 assert.deepEqual(strike('overtime-zero',5).forces,[5,5,5])
})

test('B7.1c · a lethal card cancels the response, a lethal fire tick prevents all incoming hits',()=>{
 const {hydra,runs}=keeperControls(1)
 for(const key of ['a','v']){
  const run=runs[key]
  const record=fightRecord(run,hydra.moves,fight(run).moves)
  const sim=replayKeeper(record,v21)
  assert.equal(checkKeeper(run,record,v21,sim).outcome,'win')
  const last=sim.steps.at(-1),before=sim.steps.at(-2).state
  if(key==='a')assert.equal(last.result,null)
  else{
   assert.equal(last.result.tick,4)
   assert.equal(last.result.strike,null)
   assert.deepEqual(last.result.loss,[0,0,0])
  }
  assert.equal(last.state.rng,before.rng)
  assert.equal(keeperIntent(last.state),null)
 }
})

test('B7.1c · all nine upgrades match in intact and mandatory one- and two-return parties',()=>{
 const normal=compareKeeper(v21,1,4,'greedy')
 const forced=compareKeeper(v21,1027,2,'firstTwo')
 assert.deepEqual([normal.fights,normal.win,normal.loss],[36,24,12])
 assert.deepEqual([forced.fights,forced.loss,forced.byDown[1].deals,forced.byDown[2].deals],[18,18,1,1])
})

test('B7.1c · reject incorrect versions, injected HP, other lineups, legacy swaps and invalid actions',()=>{
 for(const bad of [{...draw,rules:'old'},{...draw,moves:{}},{...draw,hp:[1,2,3]},
  {...draw,entry:{...entry47,rules:'old'}},{...draw,entry:{...entry47,hand:[]}}])
  assert.throws(()=>replayKeeper(bad))
 const substitute={...entry47,team:['elixir','chronos','ember']}
 assert.throws(()=>replayKeeper({rules:'B7.1c/keeper/v21/1',entry:substitute,moves:[]}),/verzia/)
 const swap={...entry47,reward:{kind:'NEW',key:'A',replace:'v'}}
 assert.throws(()=>replayKeeper({rules:'B7.1c/keeper/v21/1',entry:swap,moves:[]}),/verzia/)
 const start=startKeeperFight(entry47)
 for(const move of [['a'],['!1'],['v',3],['v',-1],[],['x'],['end',0,1]])
  assert.throws(()=>stepKeeper(start,move))
 assert.throws(()=>replayKeeper({...draw,moves:[...draw.moves,['end']]}),/Keeper 47 · ťah 9/)
})

test('B7.1c · a changed caster or incorrect reflection fails at the relevant action',()=>{
 for(const mutate of [s=>s.steps[0].state.lastActor=0,s=>s.steps.at(-1).result.reflected++]){
  const sim=replayKeeper(draw,v21)
  mutate(sim)
  assert.throws(()=>checkKeeper(testKeeper(0),draw,v21,sim),e=>
   e.code==='ERR_ASSERTION'&&e.message.includes('Keeper · 47')&&e.message.includes('action'))
 }
})
