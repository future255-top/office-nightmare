import {query,contractIntent,contractOpening,resolveQuery} from '../../docs/simulations/b4/query.mjs'
import {queryActions} from '../../docs/simulations/b7-query-actions.mjs'
import {modelMoves} from '../../docs/simulations/b7-model-moves.mjs'
import {rewardPlan} from '../../docs/simulations/b8-campaign/b10-weak.mjs'
import {contract,encounterScale} from './contracts.mjs'
import {sample,noviceTarget} from './opening-tactics.mjs'
import {replayEncounter} from './encounter-combat.mjs'

export function queryRules(difficulty,seed){
 const scale=encounterScale(difficulty),max=scale.health(query.maxHp)
 const {rate,redirect}=contract(difficulty)
 function profile(s){
  function intent(input,effects){
   let p=contractIntent(input,effects,max)
   if(!p)return null
   if(s.tactics?.variant==='5a'){
    const target=s.tactics.targets
    const force=Math.max(0,9-2*s.tactics.actors.length-(input.weak?effects.weakPower:0))
    p={...p,name:'5a',target,force,forces:input.life.map((_,i)=>target.includes(i)?force:0)}
   }
   // The ordinary JOIN was split before per-target rounding. Weakening
   // and the selected contract must also affect the DELETE block test.
   const forces=rewardPlan(s,p).forces.map(scale.strike)
   const interrupted=p.blockNeeded?Math.min(input.sh[p.target[0]],forces[p.target[0]])>=p.blockNeeded:p.interrupted
   return {...p,force:Math.max(...forces),forces,interrupted}
  }
  return {intent,opening:(o,hand)=>contractOpening(o,hand,max),
   resolve:(input,effects)=>resolveQuery(input,effects,intent(input,effects))}
 }
 const actions=queryActions(profile)
 function announce(s,prior){
  if(s.outcome!=='active'||s.tactics)return s
  const {team,turn}=s.heroes
  const life=team.map(t=>t.hp)
  const plan=actions.intent(s)
  const distinct=(turn-1)%3===0&&plan.target.length===2&&sample(seed,turn)<.55*.35*rate
  const tactics={variant:distinct?'5a':'',redirected:false,targets:plan.target.slice(),actors:[]}
  const state={...s,tactics}
  // Level three can follow its last diversion at most once. A failed
  // follow-up consumes the opportunity. No access to future decisions.
  if(prior?.follow!=null)tactics.cool=true
  if((turn-1)%3!==0&&plan.target.length===1&&plan.force){
   const original=plan.target[0],maxima=team.map(t=>t.max)
   let to
   if(prior?.follow!=null){
    const i=prior.follow
    if(i!==original&&life[i]>Math.max(maxima[i]/2,plan.force))to=i
   }else if(!prior?.cool)to=noviceTarget(seed,turn,life,maxima,original,plan.force,redirect,{blocked:prior?.blocked})
   if(to!==undefined){
    state.redirect=to
    tactics.targets=[to]
    tactics.redirected=true
    if(prior?.follow==null)tactics.follow=to
   }
  }
  return state
 }
 function step(s,move){
  const out=actions.step(s,move)
  if(s.tactics.variant==='5a'&&!out.result&&!move[0].startsWith('!')){
   const id=s.deck.find(c=>c.key===move[0]).owner
   const actors=s.tactics.actors
   if(!actors.includes(id))out.state.tactics={...s.tactics,actors:actors.concat(id)}
  }
  return out
 }
 function advance(s,out){
  if(!out.result||out.state.outcome!=='active')return out
  return {...out,state:announce(out.state,{...s.tactics,blocked:out.result.fullBlocks>0})}
 }
 return {announce,intent:actions.intent,step,advance,moves:modelMoves}
}

export function queryFirst(s,difficulty,seed){
 const m=queryRules(difficulty,seed),battle=m.announce(s)
 return {battle,announcement:m.intent(battle)}
}

export function replayQuery(battle,difficulty,seed,moves,aid='none'){
 const model=queryRules(difficulty,seed)
 const options=(s,plan)=>({moves:plan?[...model.moves(s),['end']]:[]})
 return replayEncounter(5,model,options,battle,moves,aid)
}
