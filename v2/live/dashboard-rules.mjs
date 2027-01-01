import {contract,encounterScale} from './contracts.mjs'
import {noviceTarget,sample} from './opening-tactics.mjs'
import {dashboardActions} from '../../docs/simulations/b7-dashboard-actions.mjs'
import {dashboard,contractIntent,contractHit,resolveDashboard} from '../../docs/simulations/b4/dashboard.mjs'
import {rewardPlan} from '../../docs/simulations/b8-campaign/b10-weak.mjs'
import {modelMoves} from '../../docs/simulations/b7-model-moves.mjs'
import {canAim} from '../../docs/simulations/b7-model-cards.mjs'

// A turn locks its phase, optional beam source, initial source HP and target.
// Only actual crystal damage, weakening and a paid redirect reprice that plan.
export function dashboardRules(difficulty,seed){
 const {rate,redirect}=contract(difficulty),scale=encounterScale(difficulty)
 const max=scale.health(dashboard.maxHp)
 const applyHit=(state,hit)=>contractHit(state,hit,max)
 function profile(s){
  function intent(input,effects){
   let p=contractIntent(input,effects,max)
   if(!p)return null
   const locked=s.tactics
   if(locked?.variant==='4a'){
    const left=input.crystals[locked.crystal]
    const power=!left?0:left<locked.crystalHP?8:18
    const force=Math.max(0,power-(input.weak?effects.weakPower:0))
    p={...p,name:'4a',force,target:[effects.redirect??locked.mark]}
   }
   const force=scale.strike(rewardPlan(s,p).force)
   return {...p,force,forces:input.life.map((_,i)=>p.target.includes(i)?force:0)}
  }
  return {applyHit,intent,resolve:(input,effects)=>resolveDashboard(input,effects,intent(input,effects))}
 }
 const actions=dashboardActions(profile)
 function announce(s,prior){
  if(s.outcome!=='active'||s.tactics)return s
  const {team,turn}=s.heroes
  const life=team.map(t=>t.hp)
  const {crystals}=s.opening
  const sources=['filter','dax'].filter(id=>crystals[id]>0)
  const chance=(sources.length===1?.9:.65)*.35*rate
  const variant=turn%3===1&&sources.length&&sample(seed,turn)<chance?'4a':''
  const tactics={variant,redirected:false}
  if(variant){
   tactics.crystal=sources[0]
   tactics.crystalHP=crystals[tactics.crystal]
   tactics.mark=life.indexOf(Math.max(...life))
  }
  const state={...s,tactics}
  const plan=actions.intent(state)
  if(!plan.spread&&plan.force){
   const to=noviceTarget(seed,turn,life,team.map(t=>t.max),plan.target[0],plan.force,redirect,prior)
   if(to!==undefined){state.redirect=to;tactics.redirected=true}
  }
  return state
 }
 function moves(s){
  const plan=actions.intent(s)
  if(!plan)return []
  return modelMoves(s).flatMap(move=>canAim(s,move[0])?
   plan.playerTargets.map(target=>[move[0],target]):[move])
 }
 // B7 owns the base response. The V3 effects layer restores the fifth
 // energy and settles deferred effects before we announce the next move.
 function advance(s,step){
  if(!step.result||step.state.outcome!=='active')return step
  const n=step.state
  if(s.tactics.variant==='4a'){
   n.opening.before=n.heroes.boss
   n.opening.openingLife=n.heroes.team.map(t=>t.hp)
  }
  return {...step,state:announce(n,{redirected:s.tactics.redirected,blocked:step.result.fullBlocks>0})}
 }
 return {intent:actions.intent,step:actions.step,moves,announce,advance}
}
