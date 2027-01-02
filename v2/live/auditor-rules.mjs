import * as model from '../../docs/simulations/b4/auditor.mjs'
import {contract,encounterScale} from './contracts.mjs'
import {noviceTarget} from './opening-tactics.mjs'

export const auditorHP=model.auditor.maxHp
export function canWaive(s,plan){
 return !!(s?.outcome==='active'&&!s.hexUsed&&!s.tactics?.variant&&plan?.bonus>0&&
  s.heroes.team.some(h=>h.id==='hex'&&h.hp>0))
}
import {sample} from './opening-tactics.mjs'
import {auditorActions} from '../../docs/simulations/b7-auditor-actions.mjs'
import {storyPlan} from '../../docs/simulations/b8-campaign/d4.mjs'
import {bonus,increase} from '../../docs/simulations/b8-campaign/balance.mjs'
import {rewardPlan} from '../../docs/simulations/b8-campaign/b10-weak.mjs'
import {cardCost,limits} from '../../docs/simulations/b3-abilities.mjs'
import {replayEncounter} from './encounter-combat.mjs'

function variation(s,p){
 const id=s.tactics?.variant
 if(!id)return p
 const [i,j]=s.tactics.targets
 // Only ordinary cards count as testimony. The audit itself also records ultimates.
 const actors=s.actions.filter(a=>!a.key.startsWith('!')).map(a=>a.owner)
 const pair=id==='9a',target=pair?[i,j]:[s.redirect??i]
 const power=pair?9:actors.at(-1)===i?8:16
 const force=Math.max(0,power-(s.opening.weak?s.weakPower??3:0))
 const cleared=pair&&actors.includes(i)&&actors.includes(j)
 return {...p,name:id,target,spread:pair,force,forces:s.heroes.team.map((_,k)=>target.includes(k)?force:0),
  findings:Math.max(0,s.opening.findings-Number(cleared)),stripped:[0,0,0],bonus:0,needed:null}
}
export function auditorRules(difficulty,seed){
 const scale=encounterScale(difficulty),max=scale.health(auditorHP)
 const {rate,redirect}=contract(difficulty)
 function profile(s){
  const price=raw=>{
   if(!raw)return null
   const plan=storyPlan(s,rewardPlan(s,variation(s,raw)))
   const extra=bonus('C2',9,s.heroes.turn+Number(difficulty==='Nadčasy'))
   const forces=increase(plan,extra).forces.map(scale.strike)
   return {...plan,forces,force:Math.max(...forces)}
  }
  return {intent:(o,e)=>price(model.intent(o,e,max)),resolve:(o,e)=>model.resolve(o,e,max,price)}
 }
 const actions=auditorActions(profile)
 function announce(s,prior={}){
  if(s.outcome!=='active'||s.tactics)return s
  const {team,turn}=s.heroes,raw=actions.intent(s)
  const targets=team.flatMap((h,i)=>h.hp?[i]:[]).sort((a,b)=>team[b].hp-team[a].hp).slice(0,2)
  const tactics={variant:'',base:raw.name,targets,redirected:false}
  const next={...s,tactics,hexUsed:!!s.hexUsed}
  if(sample(seed,turn)<.65*rate){
   if(turn%3===2&&targets.length===2){
    tactics.variant='9a'
    next.opening={...next.opening,crossCheck:true}
   }else if(turn%3===1&&raw.phase===2)tactics.variant='9b'
  }
  const plan=actions.intent(next)
  if(prior.follow!=null)tactics.cool=true
  if(!plan.spread&&plan.target.length===1&&plan.force){
   const original=plan.target[0],force=plan.forces[original],life=team.map(t=>t.hp),maxima=team.map(t=>t.max)
   let to
   if(prior.follow!=null){
    const i=prior.follow
    if(i!==original&&life[i]>Math.max(maxima[i]/2,force))to=i
   }else if(!prior.cool)to=noviceTarget(seed,turn,life,maxima,original,force,redirect,{blocked:prior.blocked},true)
   if(to!==undefined){
    next.redirect=to
    tactics.redirected=true
    if(prior.follow==null)tactics.follow=to
   }
  }
  return next
 }
 function prepareEnd(s,move,plan){
  if(move.length===1)return s
  if(move[1]!=='hex'||move.length!==2||!canWaive(s,plan))throw Error('Námietka nie je dostupná')
  return {...s,hexUsed:true,waive:plan.bonus}
 }
 function advance(s,out){
  if(!out.result)return out
  const n=out.state
  n.hexUsed=!!s.hexUsed
  if(n.outcome!=='active')return out
  if(s.tactics.variant){
   n.opening.before=n.heroes.boss
   n.opening.openingLife=n.heroes.team.map(t=>t.hp)
  }
  return {...out,state:announce(n,{...s.tactics,blocked:out.result.fullBlocks>0})}
 }
 return {...actions,announce,prepareEnd,advance}
}
export function auditorFirst(state,difficulty,seed){
 const m=auditorRules(difficulty,seed),battle=m.announce(state)
 return {battle,announcement:m.intent(battle)}
}
export function replayAuditor(battle,difficulty,seed,moves,aid='none'){
 const m=auditorRules(difficulty,seed)
 function options(s,plan){
  if(!plan)return {moves:[],prices:{}}
  const moves=m.moves(s)
  const prices=Object.fromEntries(moves.map(([k])=>[k,k.startsWith('!')?limits.cost:cardCost(s.heroes,k)]))
  moves.push(['end'])
  if(canWaive(s,plan))moves.push(['end','hex'])
  return {moves,prices}
 }
 return replayEncounter(9,m,options,battle,moves,aid)
}
