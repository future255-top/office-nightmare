import {kpiVictory} from './kpi-path.mjs'
import {poolIds,routeIds} from './opening-rewards.mjs'
import {partyOptions} from '../../docs/simulations/b3-parties.mjs'
import {draft} from '../../docs/simulations/b8-campaign/prototypes.mjs'
import {prepareCards} from './progression.mjs'
import {encounterDeal} from './encounter-deal.mjs'

// A paid KPI reward unlocks a free party choice. Keep down separate from
// recovered HP: a fallen member must sit out even after half-healing.
export function archivistRoster(p,win){
 const hp=Object.fromEntries(poolIds(p).map((id,i)=>[id,{hp:p.pool[i].hp,
  wound:p.pool[i].wound,down:win.down.includes(id)}]))
 const teams=partyOptions(routeIds(p),7,{health:hp}).map(t=>t.members.slice())
 return {hp,teams}
}
export function archivistPlan(p){
 if(p?.phase!=='kpiDone')return null
 const win=kpiVictory(p)
 if(win?.book.stage!==10||win.book.pending||p.pool.length!==10||p.rescued.length!==7)return null
 return archivistRoster(p,win)
}
export function archivistLoadout(p,win,team,changes={},inactive=win.inactive){
 if(!Array.isArray(team)||team.length!==3)return null
 const {hp,teams}=archivistRoster(p,win)
 if(!teams.some(row=>row.every(id=>team.includes(id))))return null
 const gear=prepareCards(win.book,team,inactive,changes,p.discoveries)
 return {...gear,team:team.slice(),life:team.map(id=>hp[id].hp)}
}
export function previewArchivist(p,team,changes={}){
 if(p?.phase!=='kpiDone')return null
 try{
  const win=kpiVictory(p)
  return win?archivistLoadout(p,win,team,changes):null
 }catch{return null}
}
// Campaign slot 11 after D4. The prototype was second in the added deck
// streams (12). The battle seed still depends on the actual campaign slot.
export function archivistDeal(p,gear,attempt=0,choice='none'){
 return encounterDeal(p,gear,{stage:11,maximum:draft.Archivist,drawIndex:12,attempt,choice})
}
