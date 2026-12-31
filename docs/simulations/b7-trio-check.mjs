// Compare only completed replays, action by action, with the v21 campaign.
import assert from 'node:assert/strict'
import {action,context,outcome} from '../../v2/live/combat.mjs'
import {recordTurns} from './b4-turns.mjs'

function compareState(battle,s,result,label,active){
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
  e:s.e,loan:s.loan,hand:s.hand.map(active),pile:s.pile.map(active),discard:s.discard.map(active),
  rng:s.rng,outcome:outcome(s)
 },label)
 if(battle.outcome==='active'){
  const patient=h.team.findIndex(hero=>hero.id===h.round.heal)
  assert.equal(patient,s.mended,label)
  assert.deepEqual(h.team.map((_,i)=>Number(i===patient)),s.recover,label)
  if(battle.swap?.key==='A')assert.equal(battle.redirect??null,s.guard?0:null,label)
  if(battle.swap?.key==='B')assert.equal(battle.previousDirect??0,
   s.watchTurn===s.turn&&s.atLoan===s.loan?s.direct:0,label)
  assert.deepEqual([battle.opening.before,battle.opening.weak,battle.perBlock,h.round.reflect,
   h.round.triggered.includes('ember'),h.team.map(hero=>!!h.round.played[hero.id])],
   [s.before,s.weak,s.echo?4:0,s.reflect,s.ignited,h.team.map((_,i)=>!!(s.marks&(1<<i)))],label)
 }
}

export function checkTrio(run,moves,simulation,intent,model,label){
 const ctx=context(run)
 const {turns,final}=recordTurns(run,moves)
 let s=run.s,battle=simulation.initial,frame=0
 assert.equal(simulation.steps.length,moves.length,label)
 compareState(battle,s,null,label+' · opening',ctx.a.active)
 for(const [index,[key,aim]] of moves.entries()){
  const point=label+' · turn '+s.turn+' · action '+(index+1)+' '+key
  const turn=turns[s.turn-1]
  assert.deepEqual(intent(battle,model),turn.frames[frame].intent,point)
  const step=simulation.steps[index]
  assert.deepEqual(step.result,key==='end'?turn.result:null,point)
  frame=key==='end'?0:frame+1
  const actionStep=action(ctx,s,key,aim)
  s=actionStep.after
  battle=step.state
  if(s.b)assert.equal(battle.lastActor,key==='end'?null:actionStep.owner,point)
  compareState(battle,s,step.result,point,ctx.a.active)
 }
 assert.deepEqual(s,final,label)
 assert.deepEqual(simulation.final,battle,label)
 assert.equal(intent(battle,model),null,label)
 return battle
}
