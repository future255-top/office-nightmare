import {atSas,beforeSas,sasAttempt,sasTeams,sasLoadout} from './sas-opening.mjs'
import {queryVictory,queryReturn} from './query-path.mjs'
import {poolIds,routeIds,rescueHealth} from './opening-rewards.mjs'
import {inventory,recordVictory} from './progression.mjs'
import {attemptLog,readEvents,extendsLog} from './attempt-log.mjs'
import {recoverParty} from '../live/opening-recovery.mjs'
import {replaySas} from '../live/sas-rules.mjs'
import {limit} from '../../docs/simulations/k29-injury.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const settled=p=>p.phase==='free6'
const replay=attemptLog(replaySas)
function helpFor(base,gear){
 const ids=poolIds(base),team=gear.team.map(id=>base.pool[ids.indexOf(id)])
 return ['none',...(team.some(t=>t.hp<limit(t))?['hp']:[]),'energy',...gear.active.map(c=>['card',c.key])]
}
function history(base,selected,events){
 if(!selected||Object.keys(selected).length!==2||selected.changes===undefined)throw Error('Neplatná voľba')
 const initial=sasLoadout(base,selected.team,selected.changes)
 if(!initial)throw Error('Chýba tím')
 return replay(events,base.difficulty,initial,(gear,attempt,help)=>{
  if(!gear||!helpFor(base,gear).some(h=>same(h,help)))throw Error('Neplatná pomoc')
  return sasAttempt(base,gear,attempt,help)
 },(gear,team,changes)=>sasLoadout(base,team,changes,gear.inactive))
}
export function currentSas(p){
 if(!atSas(p))return null
 try{
  if(p.phase==='sasOpening'&&p.sasLog!==undefined)return null
  return history(beforeSas(p),p.sasChoice,p.phase==='sasOpening'?[]:readEvents(p.sasLog))
 }catch{return null}
}
export function sasRetryOptions(p,team,changes={}){
 if(p?.phase!=='sas')return null
 const frame=currentSas(p)
 if(frame?.battle.outcome!=='loss')return null
 const base=beforeSas(p)
 if(team===undefined)return sasTeams(base)
 try{
  const gear=sasLoadout(base,team,changes,frame.choice.inactive)
  return gear?{...gear,help:helpFor(base,gear)}:null
 }catch{return null}
}
function victory(base,frame){
 const {team,inactive}=frame.choice,hero=base.route[5],ids=poolIds(base)
 const life=frame.battle.heroes.team.map(t=>t.hp)
 const recovery=recoverParty(6,base.pool,team.map(id=>ids.indexOf(id)),life,[rescueHealth(hero)],base.difficulty)
 const won=recordVictory(queryVictory(base).book,6,team,routeIds(base),base.run.seed)
 return {...won,team,inactive,hero,pool:recovery.pool,down:recovery.down.map(i=>ids[i])}
}
export function sasVictory(p){
 if(!settled(p))return null
 const frame=currentSas(p)
 if(frame?.battle.outcome!=='win')return null
 try{return victory(beforeSas(p),frame)}catch{return null}
}
export function sasInventory(p,hero){
 if(!atSas(p)||!poolIds(p).includes(hero))return []
 const win=settled(p)?sasVictory(p):queryVictory(beforeSas(p))
 const gear=settled(p)?win:currentSas(p)?.choice
 return win&&gear?inventory(win.book,hero,gear.inactive):[]
}
export function proposeSasMove(p,move){
 if(!atSas(p)||settled(p)||!Array.isArray(move)||move[0]==='draw')return null
 const base=beforeSas(p),events=[...(p.sasLog?.events??[]),structuredClone(move)]
 const frame=history(base,p.sasChoice,events)
 if(frame.battle.outcome==='draw')events.push(['draw'])
 const discoveries=[...new Set([...p.discoveries,...frame.found])]
 const next={...p,phase:'sas',sasLog:{v:1,events},discoveries}
 if(frame.battle.outcome!=='win')return next
 // The sixth rescue leads to a kitchen, never a normal upgrade screen.
 const {pool}=victory(base,frame)
 return {...next,phase:'free6',pool,rescued:p.route.slice(0,6)}
}
export function validSas(p,base){
 if(!atSas(p))return p.sasChoice===undefined&&p.sasLog===undefined
 const frame=currentSas(p)
 if(!frame||!frame.found.every(id=>p.discoveries.includes(id)))return false
 if(!settled(p))return ['active','loss'].includes(frame.battle.outcome)
 if(frame.battle.outcome!=='win'||!same(p.rescued,p.route.slice(0,6)))return false
 return same(victory(base,frame).pool,p.pool)
}
export function extendsSas(old,p){
 if(!atSas(old))return !atSas(p)||old.phase==='queryDone'&&p.phase==='sasOpening'
 if(!atSas(p)||!same(old.sasChoice,p.sasChoice))return false
 return extendsLog(old.sasLog,p.sasLog,settled(old))
}
export function sasReturn(p){
 const base=beforeSas(p),plan=queryReturn(base),frame=currentSas(p)
 const {team,inactive}=frame.choice,win=sasVictory(p),lost=plan.preview.lost
 plan.preview.from=p.phase
 Object.assign(lost,{team,inactive,turn:frame.battle.heroes.turn,attempt:frame.attempt,
  progress:lost.progress+(p.sasLog?.events.length??0),rescued:p.rescued.slice(3),
  victories:settled(p)?[4,5,6]:[4,5],
  unlocked:[...lost.unlocked,...(win?.unlocked??[])],
  health:frame.battle.heroes.team.map(t=>({id:t.id,hp:t.hp}))})
 return plan
}
