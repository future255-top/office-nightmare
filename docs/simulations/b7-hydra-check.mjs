// The v21 campaign is an oracle here. It never supplies the B7 simulator
// with an opening hand, intermediate state, expected target or outcome.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {rescuable} from '../../v2/campaign/catalog.mjs'
import {action,context,dealt,outcome} from '../../v2/live/combat.mjs'
import {fight} from './b4-controls.mjs'
import {loadModels,recordTurns} from './b4-turns.mjs'
import {rules,hydraIntent,replayHydra} from './b7-hydra.mjs'

function compareState(battle,s,result,label){
 const {heroes:h}=battle
 // At a terminal impact v21 keeps the pre-hit shields for the animation.
 // B3 stores only what's left. Never subtract the block on the next deal.
 const sh=s.sh.map((n,i)=>n-(result&&result.outcome!=='active'?result.blocked[i]:0))
 const used=h.team.findIndex(hero=>hero.id===h.usedBy)
 assert.deepEqual({
  life:h.team.map(hero=>hero.hp),sh:h.team.map(hero=>hero.shield),fire:h.fire,
  boss:h.boss,ward:h.ward,turn:h.turn,charge:h.charge,fired:used<0?0:1<<used,
  e:h.energy,loan:battle.loan,hand:h.hand,pile:h.pile,discard:battle.discard,
  rng:battle.rng,outcome:battle.outcome
 },{
  life:s.life,sh,fire:s.fire,boss:s.boss,ward:s.ward,turn:s.turn,charge:s.charge,fired:s.fired,
  e:s.e,loan:s.loan,hand:s.hand,pile:s.pile,discard:s.discard,rng:s.rng,outcome:outcome(s)
 },label)
 if(battle.outcome==='active'){
  assert.deepEqual([battle.opening.before,battle.opening.weak,battle.perBlock,h.round.reflect,
   h.round.triggered.includes('ember'),h.team.map(hero=>!!h.round.played[hero.id])],
   [s.before,s.weak,s.echo?4:0,s.reflect,s.ignited,h.team.map((_,i)=>!!(s.marks&(1<<i)))],label)
 }
}

export function checkHydra(record,model,simulation=replayHydra(record,model)){
 const rescue=rescuable.find(name=>name.toLowerCase()===record.rescue)
 const run=dealt(record.seed,rescue),ctx=context(run)
 const {turns,final}=recordTurns(run,record.moves)
 const label='Hydra '+record.seed+' · '+record.rescue
 let s=run.s,battle=simulation.initial,frame=0
 assert.equal(simulation.rescue,record.rescue,label)
 assert.equal(simulation.steps.length,record.moves.length,label)
 compareState(battle,s,null,label+' · opening')
 for(const [index,[key,aim]] of record.moves.entries()){
  const point=label+' · turn '+s.turn+' · action '+(index+1)+' '+key
  const turn=turns[s.turn-1]
  assert.deepEqual(hydraIntent(battle,model),turn.frames[frame].intent,point)
  const step=simulation.steps[index]
  assert.deepEqual(step.result,key==='end'?turn.result:null,point)
  frame=key==='end'?0:frame+1
  s=action(ctx,s,key,aim).after
  battle=step.state
  compareState(battle,s,step.result,point)
 }
 assert.deepEqual(s,final,label)
 assert.deepEqual(simulation.final,battle,label)
 assert.equal(hydraIntent(battle,model),null,label)
 return battle
}

export function checkDeals(model,first,count,strategy){
 assert(Number.isSafeInteger(first)&&first>0&&Number.isSafeInteger(count)&&count>0&&first+count-1<=0xffffffff)
 const stats={first,count,strategy,turns:0,decisions:0,ends:0,win:0,loss:0,draw:0,intact:0}
 for(let seed=first;seed<first+count;seed++){
  const name=rescuable[(seed-first)%rescuable.length]
  const {moves}=fight(dealt(seed,name),strategy)
  const record=JSON.parse(JSON.stringify({rules,seed,rescue:name.toLowerCase(),moves}))
  const state=checkHydra(record,model)
  stats[state.outcome]++
  stats.turns+=state.heroes.turn
  stats.decisions+=moves.length
  stats.ends+=moves.filter(([key])=>key==='end').length
  if(state.outcome==='win'&&state.heroes.team.every(h=>h.hp))stats.intact++
 }
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [model]=await loadModels()
 console.log(JSON.stringify([
  checkDeals(model,1,500,'greedy'),
  checkDeals(model,1001,1000,'firstTwo'),
  checkDeals(model,2001,100,'plan')
 ],null,2))
}
