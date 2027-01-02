import {atArchivist,beforeArchivist,archivistAttempt} from './archivist-opening.mjs'
import {archivistLoadout,archivistPlan} from './archivist-prep.mjs'
import {kpiVictory,kpiReturn} from './kpi-path.mjs'
import {masteryClaim} from './mastery-claim.mjs'
import {poolIds,routeIds} from './opening-rewards.mjs'
import {inventory,recordVictory,rewardChoices} from './progression.mjs'
import {attemptLog,readEvents,extendsLog} from './attempt-log.mjs'
import {recoverParty} from '../live/opening-recovery.mjs'
import {replayArchivist} from '../live/archivist-rules.mjs'
import {limit} from '../../docs/simulations/k29-injury.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const paid=p=>p.phase==='archivistDone'
const settled=p=>p.phase==='prize11'||paid(p)
const replay=attemptLog(replayArchivist)
function helpFor(base,gear){
 const ids=poolIds(base),team=gear.team.map(id=>base.pool[ids.indexOf(id)])
 return ['none',...(team.some(t=>t.hp<limit(t))?['hp']:[]),'energy',...gear.active.map(c=>['card',c.key])]
}
function history(base,selected,events){
 if(!selected||Object.keys(selected).length!==2||selected.changes===undefined)throw Error('Neplatná voľba')
 const initial=archivistLoadout(base,kpiVictory(base),selected.team,selected.changes)
 if(!initial)throw Error('Chýba tím')
 return replay(events,base.difficulty,initial,(gear,attempt,help)=>{
  if(!gear||!helpFor(base,gear).some(h=>same(h,help)))throw Error('Neplatná pomoc')
  return archivistAttempt(base,gear,attempt,help)
 },(gear,team,changes)=>archivistLoadout(base,kpiVictory(base),team,changes,gear.inactive))
}
export function currentArchivist(p){
 if(!atArchivist(p))return null
 try{
  if(p.phase==='archivistOpening'&&p.archivistLog!==undefined)return null
  return history(beforeArchivist(p),p.archivistChoice,p.phase==='archivistOpening'?[]:readEvents(p.archivistLog))
 }catch{return null}
}
export function archivistRetryOptions(p,team,changes={}){
 if(p?.phase!=='archivist')return null
 const frame=currentArchivist(p)
 if(frame?.battle.outcome!=='loss')return null
 const base=beforeArchivist(p)
 if(team===undefined)return archivistPlan(base).teams
 try{
  const gear=archivistLoadout(base,kpiVictory(base),team,changes,frame.choice.inactive)
  return gear?{...gear,help:helpFor(base,gear)}:null
 }catch{return null}
}
function victory(base,frame){
 const {team,inactive}=frame.choice,ids=poolIds(base)
 const life=frame.battle.heroes.team.map(t=>t.hp)
 // K2.9 caps the recovery table at ten. D5 reuses its last row for later fights.
 const recovery=recoverParty(10,base.pool,team.map(id=>ids.indexOf(id)),life,[],base.difficulty)
 const won=recordVictory(kpiVictory(base).book,11,team,routeIds(base),base.run.seed)
 return {...won,team,inactive,pool:recovery.pool,down:recovery.down.map(i=>ids[i])}
}
const {previous,claimFor,settle,restored,offered}=masteryClaim(11,7)
function resolveVictory(p,base,frame){
 return settle(p,victory(base,frame),paid(p))
}
export function archivistVictory(p){
 if(!atArchivist(p)||!settled(p))return null
 const frame=currentArchivist(p)
 if(frame?.battle.outcome!=='win')return null
 try{return resolveVictory(p,beforeArchivist(p),frame)}catch{return null}
}
export function archivistInventory(p,hero){
 if(!atArchivist(p)||!poolIds(p).includes(hero))return []
 const win=settled(p)?archivistVictory(p):kpiVictory(beforeArchivist(p))
 const choice=settled(p)?win:currentArchivist(p)?.choice
 return win&&choice?inventory(win.book,hero,choice.inactive):[]
}
export function archivistRewards(p){
 if(p?.phase!=='prize11')return []
 const win=archivistVictory(p)
 return win?rewardChoices(win.book):[]
}
export function archivistClaim(p){
 return atArchivist(p)?{stage:11,previous:previous(p),confirmed:paid(p)?archivistVictory(p)?.choice:null}:null
}
function apply(p,choice){
 return {...p,phase:'archivistDone',claims:[...p.claims,claimFor(choice)]}
}
export function proposeArchivistReward(p,choice){
 if(!offered(archivistRewards(p),choice))return null
 return apply(p,choice)
}
export function proposeArchivistMove(p,move){
 if(!atArchivist(p)||settled(p)||!Array.isArray(move)||move[0]==='draw')return null
 const base=beforeArchivist(p),events=[...(p.archivistLog?.events??[]),structuredClone(move)]
 const frame=history(base,p.archivistChoice,events)
 if(frame.battle.outcome==='draw')events.push(['draw'])
 const discoveries=[...new Set([...p.discoveries,...frame.found])]
 const next={...p,phase:'archivist',archivistLog:{v:1,events},discoveries}
 if(frame.battle.outcome!=='win')return next
 const {pool,book}=victory(base,frame),auto=restored(p,book)
 const won={...next,phase:'prize11',pool}
 return auto?apply(won,auto):won
}
export function validArchivist(p,base){
 if(!atArchivist(p))return p.archivistChoice===undefined&&p.archivistLog===undefined
 const frame=currentArchivist(p)
 if(!frame||!frame.found.every(id=>p.discoveries.includes(id)))return false
 if(!settled(p))return ['active','loss'].includes(frame.battle.outcome)
 if(frame.battle.outcome!=='win'||!same(p.rescued,p.route.slice(0,7)))return false
 return same(resolveVictory(p,base,frame).pool,p.pool)
}
export function extendsArchivist(old,p){
 if(!atArchivist(old))return !atArchivist(p)||old.phase==='kpiDone'&&p.phase==='archivistOpening'
 if(!atArchivist(p)||!same(old.archivistChoice,p.archivistChoice))return false
 if(paid(old)&&!same(old.claims,p.claims))return false
 if(paid(p)&&!settled(old)&&!same(previous(p),archivistVictory(p)?.choice))return false
 return extendsLog(old.archivistLog,p.archivistLog,settled(old))
}
export function archivistReturn(p){
 const base=beforeArchivist(p),plan=kpiReturn(base),frame=currentArchivist(p)
 const {team,inactive}=frame.choice,win=archivistVictory(p),lost=plan.preview.lost
 if(paid(p))plan.next.thirdKitchen.events.at(-1).push({team,choice:win.choice})
 plan.preview.from=p.phase
 Object.assign(lost,{team,inactive,turn:frame.battle.heroes.turn,attempt:frame.attempt,
  progress:lost.progress+(p.archivistLog?.events.length??0),won:!!win,
  victories:win?[10,11]:[10],upgrades:[lost.upgrade,...(paid(p)?[win.choice]:[])],
  unlocked:[...lost.unlocked,...(win?.unlocked??[])],
  health:frame.battle.heroes.team.map(t=>({id:t.id,hp:t.hp}))})
 return plan
}
