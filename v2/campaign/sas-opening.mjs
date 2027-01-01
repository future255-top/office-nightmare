import {queryVictory} from './query-path.mjs'
import {poolIds,routeIds} from './opening-rewards.mjs'
import {prepareCards} from './progression.mjs'
import {partyOptions} from '../../docs/simulations/b3-parties.mjs'
import {sas} from '../../docs/simulations/b4/sas.mjs'
import {encounterDeal} from './encounter-deal.mjs'
import {sasFirst} from '../live/sas-rules.mjs'

export const atSas=p=>['sasOpening','sas','free6'].includes(p?.phase)
export function beforeSas(p){
 if(!atSas(p))return p
 const {sasChoice,sasLog,...base}=p
 base.phase='queryDone'
 if(p.phase==='free6'){
  base.rescued=p.rescued.slice(0,5)
  base.pool=queryVictory(base).pool
 }
 return base
}

export function sasHealth(p,win){
 return Object.fromEntries(poolIds(p).map((id,i)=>[id,{hp:p.pool[i].hp,
  wound:p.pool[i].wound,down:win.down.includes(id)}]))
}
function teams(p,win){
 return partyOptions(routeIds(p),5,{health:sasHealth(p,win)}).map(t=>t.members.slice())
}
export function sasTeams(p){
 if(p?.phase!=='queryDone')return []
 const win=queryVictory(p)
 return win?teams(p,win):[]
}
export function sasLoadout(p,team,changes,inactive){
 const win=queryVictory(p)
 if(!win||win.book.pending||!Array.isArray(team)||team.length!==3||
    !teams(p,win).some(ids=>ids.every(id=>team.includes(id))))return null
 const cards=prepareCards(win.book,team,inactive??win.inactive,changes,p.discoveries)
 return {...cards,team:team.slice(),life:team.map(id=>p.pool[poolIds(p).indexOf(id)].hp)}
}
export function previewSas(p,team,changes={}){
 if(p?.phase!=='queryDone')return null
 try{return sasLoadout(p,team,changes)}catch{return null}
}
export function proposeSas(p,{team,changes}){
 const gear=previewSas(p,team,changes)
 if(!gear)return null
 return {...p,phase:'sasOpening',sasChoice:{team:gear.team,changes:structuredClone(changes)}}
}
export function sasAttempt(base,gear,attempt=0,choice='none'){
 const {state,seed,aid}=encounterDeal(base,gear,{stage:6,maximum:sas.maxHp,attempt,choice})
 Object.assign(state.opening,{macro:null,overflow:null,merged:null,fatal:null,minions:[0,0]})
 state.previousHero=null
 return {...sasFirst(state,base.difficulty,seed),seed,aid}
}
export function sasEntry(p){
 if(p?.phase!=='sasOpening'||p.sasLog!==undefined)return null
 try{
  const base=beforeSas(p)
  if(Object.keys(p.sasChoice).length!==2||p.sasChoice.changes===undefined)return null
  const gear=sasLoadout(base,p.sasChoice.team,p.sasChoice.changes)
  if(!gear)return null
  const {battle,announcement}=sasAttempt(base,gear)
  return {battle,announcement}
 }catch{return null}
}
