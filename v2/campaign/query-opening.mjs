import {dashboardVictory,kitchenReturn} from './dashboard-path.mjs'
import {poolIds,routeIds} from './opening-rewards.mjs'
import {prepareCards,inventory} from './progression.mjs'
import {partyOptions} from '../../docs/simulations/b3-parties.mjs'
import {query} from '../../docs/simulations/b4/query.mjs'
import {encounterDeal} from './encounter-deal.mjs'
import {queryFirst} from '../live/query-rules.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export const atQuery=p=>p?.phase==='queryOpening'
export function beforeQuery(p){
 if(!atQuery(p))return p
 const {queryChoice,...base}=p
 return {...base,phase:'dashboardDone'}
}

export function queryHealth(p,win){
 return Object.fromEntries(poolIds(p).map((id,i)=>[id,{hp:p.pool[i].hp,
  wound:p.pool[i].wound,down:win.down.includes(id)}]))
}
function teams(p,win){
 return partyOptions(routeIds(p),4,{health:queryHealth(p,win)}).map(t=>t.members.slice())
}
export function queryTeams(p){
 if(p?.phase!=='dashboardDone')return []
 const win=dashboardVictory(p)
 return win?teams(p,win):[]
}
function loadout(p,team,changes){
 const win=dashboardVictory(p)
 if(!win||win.book.pending||!Array.isArray(team)||team.length!==3||
    !teams(p,win).some(ids=>ids.every(id=>team.includes(id))))return null
 const cards=prepareCards(win.book,team,win.inactive,changes,p.discoveries)
 return {...cards,team:team.slice(),life:team.map(id=>p.pool[poolIds(p).indexOf(id)].hp)}
}
export function previewQuery(p,team,changes={}){
 if(p?.phase!=='dashboardDone')return null
 try{return loadout(p,team,changes)}catch{return null}
}
export function proposeQuery(p,{team,changes}){
 const gear=previewQuery(p,team,changes)
 if(!gear)return null
 return {...p,phase:'queryOpening',queryChoice:{team:gear.team,changes:structuredClone(changes)}}
}
export function validQuery(p,base){
 if(!atQuery(p))return p.queryChoice===undefined
 const c=p.queryChoice
 return !!c&&Object.keys(c).length===2&&c.changes!==undefined&&!!loadout(base,c.team,c.changes)
}
export function extendsQuery(old,p){
 if(!atQuery(old))return !atQuery(p)||old.phase==='dashboardDone'
 return atQuery(p)&&same(old.queryChoice,p.queryChoice)
}
export function queryInventory(p,hero){
 if(!atQuery(p)||!poolIds(p).includes(hero))return []
 const base=beforeQuery(p),win=dashboardVictory(base)
 const gear=previewQuery(base,p.queryChoice.team,p.queryChoice.changes)
 return gear?inventory(win.book,hero,gear.inactive):[]
}
export function queryAttempt(base,gear,attempt=0,choice='none'){
 const {state,seed,aid}=encounterDeal(base,gear,{stage:5,maximum:query.maxHp,attempt,choice})
 state.opening.pendingDelete=false
 state.previousHero=null
 state.removed=null
 state.actionLoss=[]
 return {...queryFirst(state,base.difficulty,seed),seed,aid}
}
export function queryEntry(p){
 if(!atQuery(p))return null
 try{
  const base=beforeQuery(p)
  if(!validQuery(p,base))return null
  const gear=loadout(base,p.queryChoice.team,p.queryChoice.changes)
  const {battle,announcement}=queryAttempt(base,gear)
  return {battle,announcement}
 }catch{return null}
}
export function queryReturn(p){
 const base=beforeQuery(p),plan=kitchenReturn(base)
 const {team,changes}=p.queryChoice
 const gear=loadout(base,team,changes)
 plan.preview.from=p.phase
 Object.assign(plan.preview.lost,{team,inactive:gear.inactive,turn:1,attempt:0,
  health:team.map((id,i)=>({id,hp:gear.life[i]}))})
 return plan
}
