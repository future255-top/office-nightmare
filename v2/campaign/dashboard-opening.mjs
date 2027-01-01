import {dashboard,start,contractIntent} from '../../docs/simulations/b4/dashboard.mjs'
import {contract,encounterScale} from '../live/contracts.mjs'
import {noviceTarget,sample} from '../live/opening-tactics.mjs'
import {readRoom,validKitchen} from './first-kitchen.mjs'
import {validInboxPath} from './inbox-path.mjs'
import {encounterDeal} from './encounter-deal.mjs'

// The opening has two full crystals. D5 uses a reduced chance for 4a.
// The filter is its source, so later hits must reprice this same choice.
export function dashboardFirst(state,difficulty,seed){
 const scale=encounterScale(difficulty),{rate,redirect}=contract(difficulty)
 const {opening,heroes:h}=state
 const plan=contractIntent(opening,{},scale.health(dashboard.maxHp))
 const variant=sample(seed,1)<.65*.35*rate?'4a':''
 const force=scale.strike(variant?18:plan.force)
 const to=noviceTarget(seed,1,opening.life,h.team.map(t=>t.max),plan.target[0],force,redirect)
 const target=to===undefined?plan.target:[to]
 const tactics={variant,redirected:to!==undefined}
 if(variant)Object.assign(tactics,{crystal:'filter',crystalHP:opening.crystals.filter})
 const battle={...state,tactics,...(to===undefined?{}:{redirect:to})}
 const announcement={...plan,name:variant||plan.name,target,force,forces:opening.life.map((_,i)=>target.includes(i)?force:0)}
 return {battle,announcement}
}

export function dashboardEntry(p){
 if(p?.phase!=='dashboardOpening'||!validInboxPath(p)||!validKitchen(p))return null
 const loadout=readRoom(p)
 const {crystals,ward}=start(loadout.team.map(id=>p.pool[loadout.roster.indexOf(id)].hp))
 const {state,seed}=encounterDeal(p,loadout,{stage:4,maximum:dashboard.maxHp,ward})
 state.opening.crystals=crystals
 return dashboardFirst(state,p.difficulty,seed)
}
