import {sas,contractIntent} from '../../docs/simulations/b4/sas.mjs'
import {contract,encounterScale} from './contracts.mjs'
import {noviceTarget} from './opening-tactics.mjs'

export function sasFirst(state,difficulty,seed){
 const scale=encounterScale(difficulty),max=scale.health(sas.maxHp)
 const {opening:o,heroes:h}=state
 const plan=contractIntent(o,{},max)
 const to=noviceTarget(seed,1,o.life,h.team.map(t=>t.max),plan.primary,scale.strike(plan.force),contract(difficulty).redirect)
 const tactics={redirected:to!==undefined,variant:''}
 const battle={...state,tactics}
 if(tactics.redirected){
  battle.redirect=to
  tactics.follow=to
 }
 const next=contractIntent(o,{redirect:to},max)
 return {battle,announcement:{...next,force:scale.strike(next.force),forces:next.forces.map(scale.strike)}}
}
