import {prototype,draft} from '../../docs/simulations/b8-campaign/prototypes.mjs'
import {devourer,settle} from '../../docs/simulations/b8-campaign/kpi.mjs'
import {bonus,increase} from '../../docs/simulations/b8-campaign/balance.mjs'
import {rewardPlan} from '../../docs/simulations/b8-campaign/b10-weak.mjs'
import {cardCost,limits} from '../../docs/simulations/b3-abilities.mjs'
import {contract,encounterScale} from './contracts.mjs'
import {noviceTarget,sample} from './opening-tactics.mjs'
import {replayEncounter} from './encounter-combat.mjs'

export const kpiHP=draft.KPI
export function canReveal(s){
 return !!(s?.outcome==='active'&&s.earnedWard&&!s.auroraUsed&&s.heroes.ward>0&&
  s.heroes.team.some(h=>h.id==='aurora'&&h.hp>0))
}
// Keep any independent barrier from 11b. A player may pass on this
// opportunity and keep the power for a future target in the same attempt.
export function reveal(s){
 if(!canReveal(s))throw Error('Svetlo pravdy nie je dostupné')
 const ward=s.tactics.variant==='11b'?Math.min(8,s.heroes.ward):0
 return {...s,heroes:{...s.heroes,ward},opening:{...s.opening,ward},
  tactics:{...s.tactics,oldWard:0},earnedWard:false,auroraUsed:true}
}
function variation(s,p){
 const {variant:id,primary}=s.tactics,k=s.kpi,h=s.heroes
 if(!id)return p
 const living=h.team.flatMap((t,i)=>t.hp?[i]:[])
 let target=[primary],force
 switch(id){
  case 'one':force=p.phase===2?17:15;break
  case 'area':target=living;force=p.phase===2?9:7;break
  case '11a':force=k.left===1&&!k.loss?17:13;break
  case '11b':target=[];force=0;break
  case '11c':target=living.filter(i=>!(k.hits&(1<<i)));force=7;break
  case '11d':target=[k.mark];force=h.team[k.mark].hp*4>=h.team[k.mark].max*3?10:18;break
  default:throw Error('Neplatný útok KPI')
 }
 if(id!=='11d'&&target.length===1&&living.includes(s.redirect))target=[s.redirect]
 force=Math.max(0,force-(s.opening.weak?s.weakPower??3:0))
 return {...p,name:id,target,force,forces:h.team.map((_,i)=>target.includes(i)?force:0),
  fortify:!target.length,spread:target.length>1,rebound:0}
}
export function kpiRules(difficulty,seed){
 const scale=encounterScale(difficulty),max=scale.health(kpiHP)
 const {rate,redirect}=contract(difficulty),goals=devourer(seed,true)
 const model=prototype('KPI',0,true,{max,price,baseEnergy:4})
 function price(s,raw){
  if(!raw)return null
  const p=variation(s,raw)
  const quoted=rewardPlan(s,increase(p,Number(p.phase===2)))
  const forces=increase(quoted,bonus('C2',11,s.heroes.turn+Number(difficulty==='Nadčasy'))).forces.map(scale.strike)
  return {...quoted,forces,force:Math.max(...forces),kpi:{...s.kpi}}
 }
 const intent=s=>price(s,model.intent(s))
 function announce(s,prior={}){
  if(s.outcome!=='active'||s.tactics)return s
  const {team,turn,ward}=s.heroes,k=s.kpi,raw=model.intent(s)
  const base=raw.spread?'area':'one',last=prior.variant||prior.base
  const alive=team.flatMap((t,i)=>t.hp?[i]:[]).sort((a,b)=>team[b].hp-team[a].hp)
  let variant=''
  function pick(id,chance){
   if(last!==id&&(last===base||chance===1||sample(seed,turn)<chance*.35*rate))variant=id
  }
  if(k.kind==='loss')pick('11a',k.left===1?.85:.45)
  if(k.kind==='survive')pick('11b',.48)
  if(k.kind==='all'&&alive.some(i=>!(k.hits&(1<<i))))pick('11c',.85)
  if(k.kind==='mark'&&raw.phase===2&&k.left===1&&team[k.mark]?.hp)pick('11d',1)
  if(!variant&&last===base)variant=base==='one'?'area':'one'
  const tactics={variant,base,primary:alive[0],oldWard:ward,redirected:false,cool:prior.follow!=null}
  const next={...s,tactics}
  if(variant==='11b'){
   const barrier=Math.max(8,ward)
   next.heroes={...s.heroes,ward:barrier}
   next.opening={...s.opening,ward:barrier}
  }
  const plan=intent(next)
  if(variant!=='11d'&&plan.target.length===1&&plan.force){
   const original=plan.target[0],life=team.map(t=>t.hp),maxima=team.map(t=>t.max)
   let to
   if(prior.follow!=null){
    const i=prior.follow
    if(i!==original&&life[i]>Math.max(maxima[i]/2,plan.force))to=i
   }else if(!prior.cool)to=noviceTarget(seed,turn,life,maxima,original,plan.force,redirect,prior)
   if(to!==undefined){
    next.redirect=to
    tactics.redirected=true
    if(prior.follow==null)tactics.follow=to
   }
  }
  return next
 }
 function step(s,move){
  const out=model.step(s,move)
  if(move[0]==='end'&&out.state.outcome==='active')
   out.state=settle(s,out.state,out.result,seed,max)
  return out
 }
 function advance(s,out){
  if(!out.result)return out
  const n=out.state
  n.auroraUsed=s.auroraUsed
  n.earnedWard=false
  if(n.outcome!=='active')return out
  const h=n.heroes
  if(s.tactics.variant){
   if(s.tactics.variant==='11b')h.ward=Math.min(h.ward,s.tactics.oldWard)
   n.opening.before=h.boss
   n.opening.openingLife=h.team.map(t=>t.hp)
  }
  if(n.event==='success'){h.ward+=4;n.earnedWard=true}
  n.opening.ward=h.ward
  return {...out,state:announce(n,{...s.tactics,blocked:out.result.fullBlocks>0})}
 }
 const start=s=>announce({...goals.start(model.startProtocols(s)),auroraUsed:false,earnedWard:false})
 return {...model,start,intent,step,advance,priority:goals.priority,freeAction:reveal}
}
export function replayKpi(battle,difficulty,seed,moves,aid='none'){
 const m=kpiRules(difficulty,seed)
 function options(s,plan){
  if(!plan)return {moves:[],prices:{}}
  const moves=m.moves(s)
  const prices=Object.fromEntries(moves.map(([k])=>[k,k.startsWith('!')?limits.cost:cardCost(s.heroes,k)]))
  if(canReveal(s)){moves.push(['aurora']);prices.aurora=0}
  return {moves:[...moves,['end']],prices}
 }
 return replayEncounter(10,m,options,battle,moves,aid)
}
