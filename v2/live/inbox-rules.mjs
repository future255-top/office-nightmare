// One immutable decision per opening. The target of 3a alone follows
// current health plus shields. No AI query reads the player's hand or pile.
import {contract,encounterScale} from './contracts.mjs'
import {noviceTarget,sample} from './opening-tactics.mjs'
import {inboxActions} from '../../docs/simulations/b7-inbox-actions.mjs'
import {inbox,contractIntent,resolveInbox} from '../../docs/simulations/b4/inbox.mjs'
import {rewardPlan} from '../../docs/simulations/b8-campaign/b10-weak.mjs'

export function inboxRules(difficulty,seed){
 const {rate,redirect}=contract(difficulty)
 const scale=encounterScale(difficulty),max=scale.health(inbox.maxHp)
 function profile(s){
  function intent(input,effects){
   let p=contractIntent(input,effects,max)
   if(!p)return null
   if(s.tactics?.variant==='3a'){
    if(p.hand.discarded.length)throw Error('Pri tomto útoku sa neodhadzuje karta')
    const score=t=>t.hp?t.hp+t.shield:-1
    const values=s.heroes.team.map(score),i=values.indexOf(Math.max(...values))
    const force=16-(input.weak?(effects.weakPower??3):0)
    p={...p,name:'3a',force,target:[i],hand:{...p.hand,mark:null,eligible:[],maxDiscard:0}}
   }else if(!p.spread)p={...p,force:Math.max(0,p.force-1)}
   const force=scale.strike(rewardPlan(s,p).force)
   return {...p,force,forces:input.life.map((_,i)=>p.target.includes(i)?force:0)}
  }
  return {intent,resolve:(input,effects)=>resolveInbox(input,effects,intent(input,effects))}
 }
 const actions=inboxActions(profile)
 function announce(s,prior){
  if(s.outcome!=='active'||s.tactics)return s
  const {team,turn}=s.heroes
  const life=team.map(t=>t.hp)
  const variant=turn%3===0&&life.filter(Boolean).length>1&&sample(seed,turn)<.55*rate?'3a':''
  const p=actions.intent(s)
  const to=variant||p.spread?undefined:noviceTarget(seed,turn,life,team.map(t=>t.max),p.target[0],p.force,redirect,prior)
  const tactics={variant,redirected:to!==undefined}
  return to===undefined?{...s,tactics}:{...s,tactics,redirect:to}
 }
 // Call after deferred combo effects. An expired shield or a new heal
 // may affect the next opening, never the already resolved strike.
 function advance(s,step){
  if(!step.result||step.state.outcome!=='active')return step
  const prior={redirected:s.tactics.redirected,blocked:step.result.fullBlocks>0}
  return {...step,state:announce(step.state,prior)}
 }
 return {...actions,announce,advance}
}
