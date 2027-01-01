import {dashboardVictory} from './dashboard-path.mjs'
import {poolIds,routeIds} from './opening-rewards.mjs'
import {prepareCards} from './progression.mjs'
import {partyOptions} from '../../docs/simulations/b3-parties.mjs'
import {query} from '../../docs/simulations/b4/query.mjs'
import {encounterDeal} from './encounter-deal.mjs'
import {queryFirst} from '../live/query-rules.mjs'

export const atQuery=p=>['queryOpening','query','free5','queryDone'].includes(p?.phase)
export function beforeQuery(p){
 if(!atQuery(p))return p
 const {queryChoice,queryLog,...base}=p
 base.phase='dashboardDone'
 if(['free5','queryDone'].includes(p.phase)){
  base.rescued=p.rescued.slice(0,4)
  if(p.phase==='queryDone')base.claims=p.claims.slice(0,3)
  // Rebuild the previous pool from the locked fourth battle, never by
  // guessing which heroes survived or storing another mutable snapshot.
  base.pool=dashboardVictory(base).pool
 }
 return base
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
export function queryLoadout(p,team,changes,inactive){
 const win=dashboardVictory(p)
 if(!win||win.book.pending||!Array.isArray(team)||team.length!==3||
    !teams(p,win).some(ids=>ids.every(id=>team.includes(id))))return null
 const cards=prepareCards(win.book,team,inactive??win.inactive,changes,p.discoveries)
 return {...cards,team:team.slice(),life:team.map(id=>p.pool[poolIds(p).indexOf(id)].hp)}
}
export function previewQuery(p,team,changes={}){
 if(p?.phase!=='dashboardDone')return null
 try{return queryLoadout(p,team,changes)}catch{return null}
}
export function proposeQuery(p,{team,changes}){
 const gear=previewQuery(p,team,changes)
 if(!gear)return null
 return {...p,phase:'queryOpening',queryChoice:{team:gear.team,changes:structuredClone(changes)}}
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
 if(p?.phase!=='queryOpening'||p.queryLog!==undefined)return null
 try{
  const base=beforeQuery(p)
  if(Object.keys(p.queryChoice).length!==2||p.queryChoice.changes===undefined)return null
  const gear=queryLoadout(base,p.queryChoice.team,p.queryChoice.changes)
  if(!gear)return null
  const {battle,announcement}=queryAttempt(base,gear)
  return {battle,announcement}
 }catch{return null}
}
