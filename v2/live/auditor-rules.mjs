import * as model from '../../docs/simulations/b4/auditor.mjs'
import {contract,encounterScale} from './contracts.mjs'
import {noviceTarget} from './opening-tactics.mjs'

export const auditorHP=model.auditor.maxHp
export function canWaive(s,plan){
 return !!(s?.outcome==='active'&&!s.hexUsed&&!s.tactics?.variant&&plan?.bonus>0&&
  s.heroes.team.some(h=>h.id==='hex'&&h.hp>0))
}
export function auditorFirst(state,difficulty,seed){
 const scale=encounterScale(difficulty),max=scale.health(auditorHP)
 const team=state.heroes.team
 const price=p=>{
  const forces=p.forces.map(scale.strike)
  return {...p,forces,force:Math.max(...forces)}
 }
 const raw=price(model.intent(state.opening,{},max))
 const to=noviceTarget(seed,1,team.map(h=>h.hp),team.map(h=>h.max),raw.target[0],
   raw.force,contract(difficulty).redirect,{},true)
 const tactics={variant:'',base:raw.name,redirected:to!==undefined}
 const battle={...state,tactics,hexUsed:false}
 if(tactics.redirected){
  tactics.follow=to
  battle.redirect=to
 }
 return {battle,announcement:price(model.intent(state.opening,{redirect:to},max))}
}
