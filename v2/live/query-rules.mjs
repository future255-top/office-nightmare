import {query,contractIntent} from '../../docs/simulations/b4/query.mjs'
import {contract,encounterScale} from './contracts.mjs'
import {sample} from './opening-tactics.mjs'

// Lock the two highest current HP slots before any player choice.
// INNER JOIN splits the original power first, then rounds per target.
export function queryFirst(s,difficulty,seed){
 const scale=encounterScale(difficulty),max=scale.health(query.maxHp)
 const plan=contractIntent(s.opening,{},max)
 const distinct=plan.target.length===2&&sample(seed,1)<.55*.35*contract(difficulty).rate
 const tactics={variant:distinct?'5a':'',redirected:false,targets:plan.target.slice()}
 const forces=plan.forces.map(n=>scale.strike(distinct&&n?9:n))
 const announcement={...plan,name:distinct?'5a':plan.name,force:Math.max(...forces),forces}
 return {battle:{...s,tactics},announcement}
}
