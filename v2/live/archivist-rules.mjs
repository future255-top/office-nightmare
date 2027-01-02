import {archivist,resolveSeal} from '../../docs/simulations/b8-campaign/archivist.mjs'
import {pressure} from '../../docs/simulations/b8-campaign/d2.mjs'
import {replayEncounter} from './encounter-combat.mjs'
import {cardCost,limits} from '../../docs/simulations/b3-abilities.mjs'
import {prototype,draft} from '../../docs/simulations/b8-campaign/prototypes.mjs'
import {bonus,increase} from '../../docs/simulations/b8-campaign/balance.mjs'
import {rewardPlan} from '../../docs/simulations/b8-campaign/b10-weak.mjs'
import {contract,encounterScale} from './contracts.mjs'
import {noviceTarget,sample} from './opening-tactics.mjs'

export const archivistHP=draft.Archivist
// Keep the attack and its targets fixed. Breaking the seal can still
// soften two attacks and reflect damage before the next deal is shown.
function variation(s,p){
 const {variant:id,targets:[i],broken}=s.tactics
 if(!id)return p
 const h=s.heroes,living=h.team.flatMap((t,k)=>t.hp?[k]:[])
 let target=[i],force,rebound=0
 switch(id){
  case '10a':force=s.broken>broken?5:14;break
  case '10b':target=living;force=5;break
  case '10c':rebound=s.broken>broken?8:0;force=18-rebound;break
  case 'one':force=15+(p.phase===2?2:0);break
  case 'area':target=living;force=7+(p.phase===2?2:0);break
  default:throw Error('Neznámy útok Archivára')
 }
 if(target.length===1&&living.includes(s.redirect))target=[s.redirect]
 force=Math.max(0,force-(s.opening.weak?s.weakPower??3:0))
 return {...p,name:id,target,force,forces:h.team.map((_,k)=>target.includes(k)?force:0),
  spread:target.length>1,fortify:false,rebound}
}
export function archivistRules(difficulty,seed){
 const scale=encounterScale(difficulty),max=scale.health(archivistHP)
 const {rate,redirect}=contract(difficulty)
 // The prototype supplies all five points. No extra point from comboEffects.
 const model=prototype('Archivist',seed,true,{max,price})
 const archive=archivist(seed,true,true,model,true)
 function price(s,raw){
  if(!raw)return null
  const p=rewardPlan(s,variation(s,raw))
  const extra=pressure(10)+bonus('C2',10,s.heroes.turn+Number(difficulty==='Nadčasy'))
  const forces=increase(p,extra).forces.map(scale.strike)
  return {...p,forces,force:Math.max(...forces)}
 }
 const intent=s=>price(s,archive.intent(s))
 function announce(s,prior={}){
  if(s.outcome!=='active'||s.tactics)return s
  const {team,turn}=s.heroes,raw=archive.intent(s)
  const base=raw.spread?'area':'one',last=prior.variant||prior.base
  const targets=team.flatMap((t,i)=>t.hp?[i]:[]).sort((a,b)=>team[b].hp-team[a].hp).slice(0,2)
  const forced=!s.rest&&s.seal&&turn%3===0&&raw.phase===2
  const pool=(s.rest?[]:forced?['10c']:[s.seal&&'10a','10b',s.seal&&'10a']).filter(k=>k&&k!==last)
  let variant=''
  if(pool.length&&(forced||sample(seed,turn)<.55*rate||last===base))
   variant=pool[Math.floor(sample(seed+19,turn)*pool.length)]
  if(!variant&&last===base)variant=base==='one'?'area':'one'
  const tactics={variant,base,targets,broken:s.broken,redirected:false,cool:prior.follow!=null}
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
  if(!out.result)return {...out,state:resolveSeal(out.state)}
  if(out.state.outcome!=='active')return out
  const n=out.state,h=n.heroes,z=out.result.strike
  if(z&&s.tactics.variant){
   if(s.tactics.variant==='10b'&&out.result.fullBlocks&&h.hand.length<7&&h.pile.length)
    h.hand.push(h.pile.shift())
   h.boss=Math.max(0,h.boss-(z.rebound??0))
   if(!h.boss){n.outcome='win';n.opening=null;return out}
   const life=h.team.map(t=>t.hp)
   Object.assign(n.opening,{before:h.boss,boss:h.boss,life,openingLife:life})
  }
  h.ward=n.opening.ward=s.seal?12:0
  n.opening.before=h.boss
  const ready=archive.start(n,n.broken,s.marked,n.rest)
  return {...out,state:announce(ready,{...s.tactics,blocked:out.result.fullBlocks>0})}
 }
 return {...archive,intent,announce,advance,start:s=>announce(archive.start(model.startProtocols(s)))}
}
export function archivistFirst(state,difficulty,seed){
 const m=archivistRules(difficulty,seed),battle=m.start(state)
 return {battle,announcement:m.intent(battle)}
}

export function replayArchivist(battle,difficulty,seed,moves,aid='none'){
 const m=archivistRules(difficulty,seed)
 function options(s,plan){
  if(!plan)return {moves:[],prices:{}}
  const moves=m.moves(s)
  const prices=Object.fromEntries(moves.map(([k])=>[k,k.startsWith('!')?limits.cost:cardCost(s.heroes,k)]))
  return {moves:[...moves,['end']],prices}
 }
 return replayEncounter(11,m,options,battle,moves,aid)
}
