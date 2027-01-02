import * as model from '../../docs/simulations/b4/meeting.mjs'
import {meetingActions} from '../../docs/simulations/b7-meeting-actions.mjs'
import {cardCost,limits} from '../../docs/simulations/b3-abilities.mjs'
import {contract,encounterScale} from './contracts.mjs'
import {noviceTarget,sample} from './opening-tactics.mjs'
import {meetingCost} from '../../docs/simulations/b8-campaign/d3.mjs'
import {bonus,increase} from '../../docs/simulations/b8-campaign/balance.mjs'
import {rewardPlan} from '../../docs/simulations/b8-campaign/b10-weak.mjs'
import {replayEncounter} from './encounter-combat.mjs'
import recipes from './combo-data.mjs'

const pairs=recipes.filter(row=>row.length===4)
function paired(s,slot){
 const owner=key=>s.deck.find(c=>c.key===key)?.owner
 const id=s.heroes.team[slot].id
 return pairs.some(([,name,a,b])=>{
  const first=s.sequence.indexOf(a)
  return first>=0&&s.sequence.indexOf(b)>first&&owner(a)!==owner(b)&&(owner(a)===id||owner(b)===id)
 })
}

// A vote counts cards and ultimates. The two special attacks respond only
// to ordinary cards, in their actual play order, as in the D5 simulator.
function variant(s,plan,id){
 if(!id)return plan
 const i=s.tactics.chair
 const target=id==='7a'?[s.redirect??i]:s.heroes.team.flatMap((t,j)=>t.hp?[j]:[])
 const actors=s.sequence.map(key=>s.deck.find(c=>c.key===key).owner)
 const chair=s.heroes.team[i].id
 const first=actors.indexOf(chair)
 const answered=first>=0&&actors.slice(first+1).some(x=>x!==chair)
 const weak=s.opening.weak?s.weakPower??3:0
 const forces=s.heroes.team.map((t,j)=>{
  if(!target.includes(j))return 0
  const n=id==='7a'?(answered?6:15):(paired(s,j)?3:9)
  return Math.max(0,n-weak)
 })
 return {...plan,name:id,target,forces,force:Math.max(...forces),spread:target.length>1,
  chair:i,missingShield:null}
}
export function meetingRules(difficulty,seed){
 const scale=encounterScale(difficulty),max=scale.health(model.meeting.maxHp)
 const {rate,redirect}=contract(difficulty)
 function profile(s){
  const price=raw=>{
   if(!raw)return null
   const id=s.tactics?.variant
   const v=variant(s,raw,id)
   const extra=(v.needed>0||id==='7a'&&v.force>6)?5:
    (id==='7b'&&v.forces.every(x=>!x||x>3)||v.name==='Zamietnutá námietka'&&v.bonus>0)?3:0
   const live={...v,forces:v.forces.map(n=>n?n+extra:0)}
   const pressure=1+bonus('C2',7,s.heroes.turn+Number(difficulty==='Nadčasy'))
   const cost=meetingCost(s,rewardPlan(s,live),id)
   const forces=increase(cost,pressure).forces.map(scale.strike)
   const missingShield=v.missingShield==null?null:Math.max(0,forces[v.target[0]]-s.heroes.team[v.target[0]].shield)
   return {...cost,forces,force:Math.max(...forces),missingShield}
  }
  return {intent:(o,e)=>price(model.intent(o,e,max)),resolve:(o,e)=>model.resolve(o,e,max,price)}
 }
 const actions=meetingActions(profile,max)
 function announce(s,prior={}){
  if(s.outcome!=='active'||s.tactics)return s
  const {team,turn}=s.heroes,raw=actions.intent(s)
  const living=team.map((_,i)=>i).filter(i=>team[i].hp).sort((a,b)=>team[b].hp-team[a].hp)
  const tactics={variant:'',redirected:false},next={...s,tactics,sequence:[]}
  if(living.length>=2){
   const roll=sample(seed,turn)
   if(raw.name==='Povinná účasť'&&roll<.65*rate)tactics.variant='7a'
   if(raw.name==='Zamietnutá námietka'&&raw.phase===2&&roll<.75*rate)tactics.variant='7b'
   if(tactics.variant)tactics.chair=living[0]
  }
  const plan=actions.intent(next)
  if(prior.follow!=null)tactics.cool=true
  if(!plan.spread&&plan.target.length===1&&plan.force){
   const original=plan.target[0],force=plan.forces[original]
   const life=team.map(t=>t.hp),maxima=team.map(t=>t.max)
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
 function step(s,move){
  const out=actions.step(s,move)
  if(!out.result&&!move[0].startsWith('!'))out.state.sequence=s.sequence.concat(move[0])
  return out
 }
 function advance(s,out){
  if(!out.result||out.state.outcome!=='active')return out
  // D5 settles delayed damage and healing after special attacks. Refresh
  // both snapshots before evaluating the next phase and original target.
  if(s.tactics.variant){
   out.state.opening.before=out.state.heroes.boss
   out.state.opening.openingLife=out.state.heroes.team.map(t=>t.hp)
  }
  return {...out,state:announce(out.state,{...s.tactics,blocked:out.result.fullBlocks>0})}
 }
 return {...actions,announce,step,advance}
}
export function meetingFirst(state,difficulty,seed){
 const m=meetingRules(difficulty,seed),battle=m.announce(state)
 return {battle,announcement:m.intent(battle)}
}
export function replayMeeting(battle,difficulty,seed,moves,aid='none'){
 const m=meetingRules(difficulty,seed)
 function options(s,plan){
  if(!plan)return {moves:[],prices:{}}
  const moves=m.moves(s)
  const prices=Object.fromEntries(moves.map(([k])=>[k,k.startsWith('!')?limits.cost:cardCost(s.heroes,k)]))
  return {moves:[...moves,['end']],prices}
 }
 return replayEncounter(7,m,options,battle,moves,aid)
}
