import {atAuditor,beforeAuditor,auditorAttempt,auditorParty} from './auditor-opening.mjs'
import {auditorLoadout,auditorRoster} from './auditor-prep.mjs'
import {firewallVictory,firewallReturn} from './firewall-path.mjs'
import {poolIds,routeIds} from './opening-rewards.mjs'
import {inventory,recordVictory} from './progression.mjs'
import {attemptLog,readEvents,extendsLog} from './attempt-log.mjs'
import {recoverParty} from '../live/opening-recovery.mjs'
import {replayAuditor} from '../live/auditor-rules.mjs'
import {limit} from '../../docs/simulations/k29-injury.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const settled=p=>p?.phase==='auditorDone'
const replay=attemptLog(replayAuditor)
function helpFor(base,gear){
 const ids=poolIds(base),pool=auditorParty(base,gear).pool
 return ['none',...(gear.team.some(id=>{
  const t=pool[ids.indexOf(id)]
  return t.hp<limit(t)
 })?['hp']:[]),'energy',...gear.active.map(c=>['card',c.key])]
}
function history(base,c,events){
 if(!c||Object.keys(c).length!==2||c.changes===undefined)throw Error('Chybná voľba')
 const win=firewallVictory(base)
 const initial=auditorLoadout(base,win,c.team,c.changes)
 return replay(events,base.difficulty,initial,(gear,attempt,help)=>{
  if(!gear||!helpFor(base,gear).some(h=>same(h,help)))throw Error('Neplatná pomoc')
  return auditorAttempt(base,gear,attempt,help)
 },(gear,team,changes)=>auditorLoadout(base,win,team,changes,gear.inactive))
}
export function currentAuditor(p){
 if(!atAuditor(p))return null
 try{
  const first=p.phase==='auditorOpening'
  if(first&&p.auditorLog!==undefined)return null
  return history(beforeAuditor(p),p.auditorChoice,first?[]:readEvents(p.auditorLog))
 }catch{return null}
}
export function auditorRetryOptions(p,team,changes={}){
 if(p?.phase!=='auditor')return null
 const frame=currentAuditor(p)
 if(frame?.battle.outcome!=='loss')return null
 try{
  const base=beforeAuditor(p),win=firewallVictory(base)
  if(team===undefined)return auditorRoster(base,win).teams
  const gear=auditorLoadout(base,win,team,changes,frame.choice.inactive)
  return gear?{...gear,help:helpFor(base,gear)}:null
 }catch{return null}
}
function victory(base,frame){
 const {team,inactive}=frame.choice,ids=poolIds(base)
 const life=frame.battle.heroes.team.map(t=>t.hp)
 const recovery=recoverParty(9,auditorParty(base,frame.choice).pool,team.map(id=>ids.indexOf(id)),life,[],base.difficulty)
 // Start from the permanent book, never from Hex's temporary level.
 const won=recordVictory(firewallVictory(base).book,9,team,routeIds(base),base.run.seed)
 return {...won,team,inactive,pool:recovery.pool,down:recovery.down.map(i=>ids[i])}
}
export function auditorVictory(p){
 if(!settled(p))return null
 const frame=currentAuditor(p)
 if(frame?.battle.outcome!=='win')return null
 try{return victory(beforeAuditor(p),frame)}catch{return null}
}
export function auditorInventory(p,hero){
 if(!atAuditor(p)||!poolIds(p).includes(hero))return []
 const win=settled(p)?auditorVictory(p):firewallVictory(beforeAuditor(p))
 const gear=settled(p)?win:currentAuditor(p)?.choice
 if(!win||!gear)return []
 return inventory(win.book,hero,gear.inactive)
  .map(c=>c.key===gear.temporaryKey?{...c,tier:'II',temporary:true}:c)
}
export function proposeAuditorMove(p,move){
 if(!atAuditor(p)||settled(p)||!Array.isArray(move)||move[0]==='draw')return null
 const base=beforeAuditor(p),events=[...(p.auditorLog?.events??[]),structuredClone(move)]
 const frame=history(base,p.auditorChoice,events)
 if(frame.battle.outcome==='draw')events.push(['draw'])
 const discoveries=[...new Set([...p.discoveries,...frame.found])]
 const next={...p,phase:'auditor',auditorLog:{v:1,events},discoveries}
 if(frame.battle.outcome!=='win')return next
 return {...next,phase:'auditorDone',pool:victory(base,frame).pool}
}
export function validAuditor(p){
 if(!atAuditor(p))return p.auditorChoice===undefined&&p.auditorLog===undefined
 const frame=currentAuditor(p)
 if(!frame||!frame.found.every(id=>p.discoveries.includes(id)))return false
 if(!settled(p))return ['active','loss'].includes(frame.battle.outcome)
 return frame.battle.outcome==='win'&&same(p.rescued,p.route)&&same(victory(beforeAuditor(p),frame).pool,p.pool)
}
export function extendsAuditor(old,p){
 if(!atAuditor(old))return !atAuditor(p)||old.phase==='firewallDone'&&p.phase==='auditorOpening'
 return atAuditor(p)&&same(old.auditorChoice,p.auditorChoice)&&extendsLog(old.auditorLog,p.auditorLog,settled(old))
}
export function auditorReturn(p){
 const plan=firewallReturn(beforeAuditor(p)),{battle,choice,attempt}=currentAuditor(p)
 const lost=plan.preview.lost,win=auditorVictory(p)
 plan.preview.from=p.phase
 Object.assign(lost,{team:choice.team,inactive:choice.inactive,turn:battle.heroes.turn,attempt,
  progress:lost.progress+(p.auditorLog?.events.length??0),won:!!win,victories:win?[7,8,9]:[7,8],
  unlocked:[...lost.unlocked,...(win?.unlocked??[])],reserve:win?.free??null,
  health:battle.heroes.team.map(t=>({id:t.id,hp:t.hp}))})
 return plan
}
