import {attemptLog,readEvents,extendsLog} from './attempt-log.mjs'
import {readRoom} from './first-kitchen.mjs'
import {dashboardAttempt} from './dashboard-opening.mjs'
import {poolIds,routeIds,rescueHealth} from './opening-rewards.mjs'
import {prepareCards,recordVictory} from './progression.mjs'
import {replayDashboard} from '../live/dashboard-combat.mjs'
import {recoverParty} from '../live/opening-recovery.mjs'
import {partyOptions} from '../../docs/simulations/b3-parties.mjs'
import {recruit} from '../../docs/simulations/k29-injury.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const inFight=p=>['dashboardOpening','dashboard'].includes(p.phase)
const settled=p=>p.phase==='free4'
const replay=attemptLog(replayDashboard)

// Preserve the actual Keeper and Inbox history. A kitchen always healed
// six heroes to full, so a separate mutable copy of that pool is unnecessary.
export function beforeDashboard(p){
 if(!settled(p)&&p.phase!=='dashboard')return p
 const {dashboardLog,...base}=p
 base.phase='dashboardOpening'
 if(settled(p)){
  base.rescued=p.rescued.slice(0,3)
  base.pool=poolIds(base).map(id=>recruit(rescueHealth(id)))
 }
 return base
}
const teams=p=>partyOptions(routeIds(p),3).map(row=>row.members.slice())
function loadout(base,room,previous,team,changes){
 if(!Array.isArray(team)||team.length!==3||!teams(base).some(ids=>ids.every(id=>team.includes(id))))
  throw Error('Neplatný tím pre Dashboard')
 return {team:team.slice(),...prepareCards(room.book,team,previous.inactive,changes,base.discoveries)}
}
function history(base,events){
 const room=readRoom(base)
 const first={team:room.team,inactive:room.inactive,active:room.active}
 return replay(events,base.difficulty,first,
  (choice,attempt,help)=>dashboardAttempt(base,{...choice,roster:room.roster},attempt,help),
  (choice,team,changes)=>loadout(base,room,choice,team,changes))
}

export function currentDashboard(p){
 if(!p||!inFight(p)&&!settled(p))return null
 try{
  if(p.phase==='dashboardOpening')return p.dashboardLog===undefined?history(p,[]):null
  return history(beforeDashboard(p),readEvents(p.dashboardLog))
 }catch{return null}
}

export function dashboardRetryOptions(p,team,changes={}){
 if(p?.phase!=='dashboard')return null
 const frame=currentDashboard(p)
 if(frame?.battle.outcome!=='loss')return null
 const base=beforeDashboard(p)
 if(team===undefined)return teams(base)
 try{
  const gear=loadout(base,readRoom(base),frame.choice,team,changes)
  // The kitchen fully healed every available hero. HP would add zero.
  return {...gear,help:['none','energy',...gear.active.map(c=>['card',c.key])]}
 }catch{return null}
}

function victory(base,frame){
 const {team,inactive}=frame.choice
 const {book,roster}=readRoom(base)
 const life=frame.battle.heroes.team.map(t=>t.hp)
 const ids=team.map(id=>roster.indexOf(id))
 const hero=base.route[3]
 const recovery=recoverParty(4,base.pool,ids,life,[rescueHealth(hero)],base.difficulty)
 const won=recordVictory(book,4,team,routeIds(base),base.run.seed)
 return {...won,team,inactive,hero,pool:recovery.pool,down:recovery.down.map(i=>roster[i])}
}
export function dashboardVictory(p){
 if(!settled(p))return null
 const frame=currentDashboard(p)
 if(frame?.battle.outcome!=='win')return null
 return victory(beforeDashboard(p),frame)
}

export function validDashboardPath(p,base){
 if(base===p)return p.dashboardLog===undefined
 const frame=currentDashboard(p)
 if(!frame||!frame.found.every(id=>p.discoveries.includes(id)))return false
 if(!settled(p))return ['active','loss'].includes(frame.battle.outcome)
 if(frame.battle.outcome!=='win'||!same(p.rescued,p.route.slice(0,4)))return false
 return same(victory(base,frame).pool,p.pool)
}
export function extendsDashboard(old,next){
 if(!old.dashboardLog&&!next.dashboardLog)return true
 if(!inFight(old)&&!settled(old))return false
 return extendsLog(old.dashboardLog,next.dashboardLog,settled(old))
}

export function proposeDashboard(p,move){
 if(!inFight(p)||!Array.isArray(move)||move[0]==='draw')return null
 const base=beforeDashboard(p)
 const events=[...(p.dashboardLog?.events??[]),structuredClone(move)]
 const frame=history(base,events)
 if(frame.battle.outcome==='draw')events.push(['draw'])
 const discoveries=[...new Set([...p.discoveries,...frame.found])]
 const next={...p,phase:'dashboard',dashboardLog:{v:1,events},discoveries}
 if(frame.battle.outcome!=='win')return next
 const {pool}=victory(base,frame)
 return {...next,phase:'free4',pool,rescued:p.route.slice(0,4)}
}
