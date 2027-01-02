import {replayEncounter} from './encounter-combat.mjs'
import {cardCost,limits} from '../../docs/simulations/b3-abilities.mjs'
import {prototype,draft} from '../../docs/simulations/b8-campaign/prototypes.mjs'
import {bonus,increase} from '../../docs/simulations/b8-campaign/balance.mjs'
import {rewardPlan} from '../../docs/simulations/b8-campaign/b10-weak.mjs'
import {contract,encounterScale} from './contracts.mjs'
import {noviceTarget,sample} from './opening-tactics.mjs'

export const firewallHP=draft.Firewall
// The protocol and the attack are distinct. Only reprice the announced
// attack during a turn. Drawing cards cannot reselect its original owners.
function variation(s,p){
 const {variant:id,targets:[i,j],openingHP}=s.tactics
 if(!id)return p
 const h=s.heroes,living=h.team.flatMap((t,k)=>t.hp?[k]:[])
 let target=[i],force
 switch(id){
  case '8a':force=h.team[i].shield>=5?8:14;break
  case '8b':if(h.ward)target=[i,j];force=8;break
  case '8c':target=living;force=openingHP-h.boss+(h.fire[0]??0)>=12?5:10;break
  case 'one':force=15+(p.phase===2?2:0);break
  case 'area':target=living;force=7+(p.phase===2?2:0);break
  default:throw Error('Neznámy útok Firewallu')
 }
 if(target.length===1&&living.includes(s.redirect))target=[s.redirect]
 force=Math.max(0,force-(s.opening.weak?s.weakPower??3:0))
 return {...p,name:id,target,force,forces:h.team.map((_,k)=>target.includes(k)?force:0),
  spread:target.length>1,fortify:false,rebound:0}
}
export function firewallRules(difficulty,seed){
 const scale=encounterScale(difficulty),max=scale.health(firewallHP)
 const {rate,redirect}=contract(difficulty)
 // The shared client combo layer adds the fifth point after settlement.
 const model=prototype('Firewall',seed,true,{max,price,baseEnergy:4})
 function price(s,raw){
  if(!raw)return null
  const p=rewardPlan(s,variation(s,raw))
  const pressure=bonus('C2',8,s.heroes.turn+Number(difficulty==='Nadčasy'))
  const forces=increase(p,pressure).forces.map(scale.strike)
  return {...p,forces,force:Math.max(...forces)}
 }
 const intent=s=>price(s,model.intent(s))
 function announce(s,prior={}){
  if(s.outcome!=='active'||s.tactics)return s
  const {team,turn,boss}=s.heroes,raw=model.intent(s)
  const base=raw.spread?'area':'one',last=prior.variant||prior.base
  const targets=team.flatMap((t,i)=>t.hp?[i]:[]).sort((a,b)=>team[b].hp-team[a].hp).slice(0,2)
  const shutdown=raw.phase===2&&turn%3===0&&raw.protocol!=='attack'
  const port=targets.length===2&&raw.protocol==='shield'
  const pool=(shutdown?['8c']:port?['8a','8b','8b']:['8a']).filter(k=>k!==last)
  let variant=''
  if(pool.length&&(shutdown||sample(seed,turn)<.53*.35*rate||last===base))
   variant=pool[Math.floor(sample(seed+19,turn)*pool.length)]
  if(!variant&&last===base)variant=base==='one'?'area':'one'
  const tactics={variant,base,targets,openingHP:boss,redirected:false,cool:prior.follow!=null}
  const next={...s,tactics},plan=intent(next)
  if(!plan.spread&&plan.target.length===1&&plan.force){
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
 function advance(s,out){
  if(!out.result||out.state.outcome!=='active')return out
  const n=out.state
  if(s.tactics.variant){
   n.opening.before=n.heroes.boss
   n.opening.openingLife=n.heroes.team.map(t=>t.hp)
  }
  return {...out,state:announce(n,{...s.tactics,blocked:out.result.fullBlocks>0})}
 }
 return {...model,intent,announce,advance,start:s=>announce(model.startProtocols(s))}
}
export function firewallFirst(state,difficulty,seed){
 const m=firewallRules(difficulty,seed),battle=m.start(state)
 return {battle,announcement:m.intent(battle)}
}

export function replayFirewall(battle,difficulty,seed,moves,aid='none'){
 const m=firewallRules(difficulty,seed)
 function options(s,plan){
  if(!plan)return {moves:[],prices:{}}
  const moves=m.moves(s)
  const prices=Object.fromEntries(moves.map(([k])=>[k,k.startsWith('!')?limits.cost:cardCost(s.heroes,k)]))
  return {moves:[...moves,['end']],prices}
 }
 return replayEncounter(8,m,options,battle,moves,aid)
}
