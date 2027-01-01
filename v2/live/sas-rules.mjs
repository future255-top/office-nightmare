import {sas,contractIntent,resolveSas,cost,applyHit} from '../../docs/simulations/b4/sas.mjs'
import {sasActions} from '../../docs/simulations/b7-sas-actions.mjs'
import {rewardPlan} from '../../docs/simulations/b8-campaign/b10-weak.mjs'
import {contract,encounterScale} from './contracts.mjs'
import {noviceTarget,sample} from './opening-tactics.mjs'
import {replayEncounter} from './encounter-combat.mjs'

export function sasRules(difficulty,seed){
 const scale=encounterScale(difficulty),max=scale.health(sas.maxHp)
 const {rate,redirect}=contract(difficulty)
 function profile(s){
  function intent(input,effects={}){
   let plan=contractIntent(input,effects,max)
   if(!plan)return null
   if(s.tactics?.variant==='6a'){
    const left=input.minions.filter(Boolean).length
    const force=16+4*left-(input.weak?effects.weakPower??3:0)
    plan={...plan,name:'6a',bonus:4*left,rebound:4*(s.tactics.initial-left),
     force,forces:input.life.map((_,i)=>i===input.fatal?force:0)}
   }
   const priced=rewardPlan(s,plan)
   // Block the direct hit to prevent the surcharge. Recurring macro
   // damage is included in the rounded total, not in this threshold.
   return {...priced,force:scale.strike(priced.force),forces:priced.forces.map(scale.strike)}
  }
  return {intent,cost:(o,card)=>cost(o,card,max),applyHit:(o,hit)=>applyHit(o,hit,max),
   resolve:(input,effects)=>resolveSas(input,effects,intent(input,effects),max)}
 }
 const actions=sasActions(profile)
 function announce(s,prior){
  if(s.outcome!=='active'||s.tactics)return s
  const {team,turn}=s.heroes,plan=actions.intent(s)
  const variant=turn%5===0&&plan.phase===2&&sample(seed,turn)<.8*rate?'6a':''
  const tactics={redirected:false,variant}
  const state={...s,tactics}
  if(variant)tactics.initial=s.opening.minions.filter(Boolean).length
  if(prior?.follow!=null)tactics.cool=true
  if(!variant&&!plan.spread&&plan.target.length===1&&plan.force){
   const original=plan.primary,force=plan.forces[original],life=team.map(t=>t.hp),maxima=team.map(t=>t.max)
   let to
   if(prior?.follow!=null){
    const i=prior.follow
    if(i!==original&&life[i]>Math.max(maxima[i]/2,force))to=i
   }else if(!prior?.cool)to=noviceTarget(seed,turn,life,maxima,original,force,redirect,{blocked:prior?.blocked})
   // A recurring macro stays on its owner. Reject a diversion that
   // would change the number of targets or the announced damage.
   if(to!==undefined){
    const alt=actions.intent({...state,redirect:to})
    if(alt.target.length===1&&alt.target[0]===to&&alt.forces[to]===force){
     state.redirect=to
     tactics.redirected=true
     if(prior?.follow==null)tactics.follow=to
    }
   }
  }
  return state
 }
 function advance(s,out){
  if(!out.result||out.state.outcome!=='active')return out
  const n=out.state,h=n.heroes,z=out.result.strike
  if(z?.rebound){
   h.boss=Math.max(0,h.boss-z.rebound)
   if(!h.boss){n.outcome='win';n.opening=null;return out}
  }
  if(s.tactics.variant)n.opening.before=n.opening.boss=h.boss
  const state=announce(n,{...s.tactics,blocked:out.result.fullBlocks>0})
  if(out.result.warning){
   const next=actions.intent(state)
   out.result.warning={name:next.name,target:next.primary,force:next.force}
  }
  return {...out,state}
 }
 return {...actions,announce,advance}
}
export function sasFirst(state,difficulty,seed){
 const m=sasRules(difficulty,seed),battle=m.announce(state)
 return {battle,announcement:m.intent(battle)}
}
export function replaySas(battle,difficulty,seed,moves,aid='none'){
 const model=sasRules(difficulty,seed)
 function options(s,plan){
  if(!plan)return {moves:[],prices:{}}
  const moves=model.moves(s)
  const keys=new Set([...s.heroes.hand,...moves.map(m=>m[0])])
  const prices=Object.fromEntries([...keys].map(key=>[key,model.cost(s,key)]))
  return {moves:[...moves,['end']],prices}
 }
 return replayEncounter(6,model,options,battle,moves,aid)
}
