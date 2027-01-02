import {kpiAttempt,kpiLoadout,kpiPlan} from './kpi-opening.mjs'
import {kitchenState} from './third-kitchen.mjs'
import {recruit} from '../../docs/simulations/k29-injury.mjs'
import {poolIds,routeIds,rescueHealth} from './opening-rewards.mjs'
import {inventory,recordVictory,rewardChoices} from './progression.mjs'
import {attemptLog,readEvents,extendsLog} from './attempt-log.mjs'
import {recoverParty} from '../live/opening-recovery.mjs'
import {replayKpi} from '../live/kpi-rules.mjs'

import {masteryClaim} from './mastery-claim.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const paid=p=>p.phase==='kpiDone'
const settled=p=>p.phase==='prize10'||paid(p)
export const atKpi=p=>['kpiOpening','kpi','prize10','kpiDone'].includes(p?.phase)
export function beforeKpi(p){
 if(!atKpi(p))return p
 const {kpiLog,...base}=p
 base.phase='room3'
 if(settled(p)){
  base.pool=poolIds(base).map(id=>recruit(rescueHealth(id)))
  if(paid(p))base.claims=p.claims.slice(0,6)
 }
 return base
}
const replay=attemptLog(replayKpi)
// Kitchen 3 restores everyone to full health, even after changing the team.
const helpFor=g=>['none','energy',...g.active.map(c=>['card',c.key])]
function revise(base,prev,team,changes){
 return kpiLoadout(base,team,changes,prev.inactive)
}
function history(base,events){
 const first=kpiLoadout(base,kitchenState(base).team)
 return replay(events,base.difficulty,first,(choice,attempt,help)=>{
  if(!helpFor(choice).some(h=>same(h,help)))throw Error('Neplatná pomoc')
  return kpiAttempt(base,choice,attempt,help)
 },(choice,team,changes)=>revise(base,choice,team,changes))
}
export function currentKpi(p){
 if(!atKpi(p))return null
 try{
  if(p.phase==='kpiOpening'&&p.kpiLog!==undefined)return null
  return history(beforeKpi(p),p.phase==='kpiOpening'?[]:readEvents(p.kpiLog))
 }catch{return null}
}
export function kpiRetryOptions(p,team,changes={}){
 if(p?.phase!=='kpi')return null
 const frame=currentKpi(p)
 if(frame?.battle.outcome!=='loss')return null
 const base=beforeKpi(p)
 if(team===undefined)return kpiPlan(base).teams
 try{
  const choice=revise(base,frame.choice,team,changes)
  return {...choice,help:helpFor(choice)}
 }catch{return null}
}
function victory(base,frame){
 const {team,inactive}=frame.choice,ids=poolIds(base)
 const life=frame.battle.heroes.team.map(t=>t.hp)
 const recovery=recoverParty(10,base.pool,team.map(id=>ids.indexOf(id)),life,[],base.difficulty)
 const won=recordVictory(kitchenState(base).book,10,team,routeIds(base),base.run.seed)
 return {...won,team,inactive,pool:recovery.pool,down:recovery.down.map(i=>ids[i])}
}
const {previous,claimFor,settle,restored,offered}=masteryClaim(10,6)
function resolveVictory(p,base,frame){
 return settle(p,victory(base,frame),paid(p))
}
export function kpiVictory(p){
 if(!atKpi(p)||!settled(p))return null
 const frame=currentKpi(p)
 if(frame?.battle.outcome!=='win')return null
 try{return resolveVictory(p,beforeKpi(p),frame)}catch{return null}
}
export function kpiInventory(p,hero){
 if(!atKpi(p)||!poolIds(p).includes(hero))return []
 const win=settled(p)?kpiVictory(p):kitchenState(beforeKpi(p))
 const choice=settled(p)?win:currentKpi(p)?.choice
 if(!win||!choice)return []
 return inventory(win.book,hero,choice.inactive)
  .map(c=>c.key===choice.temporaryKey?{...c,tier:'II',temporary:true}:c)
}
export function kpiRewards(p){
 if(p?.phase!=='prize10')return []
 const win=kpiVictory(p)
 return win?rewardChoices(win.book):[]
}
export function kpiClaim(p){
 return atKpi(p)?{stage:10,previous:previous(p),confirmed:paid(p)?kpiVictory(p)?.choice:null}:null
}
function apply(p,choice){
 return {...p,phase:'kpiDone',claims:[...p.claims,claimFor(choice)]}
}
export function proposeKpiReward(p,choice){
 if(!offered(kpiRewards(p),choice))return null
 return apply(p,choice)
}
export function proposeKpiMove(p,move){
 if(!atKpi(p)||settled(p)||!Array.isArray(move)||move[0]==='draw')return null
 const base=beforeKpi(p),events=[...(p.kpiLog?.events??[]),structuredClone(move)]
 const frame=history(base,events)
 if(frame.battle.outcome==='draw')events.push(['draw'])
 const discoveries=[...new Set([...p.discoveries,...frame.found])]
 const next={...p,phase:'kpi',kpiLog:{v:1,events},discoveries}
 if(frame.battle.outcome!=='win')return next
 const {pool,book}=victory(base,frame),auto=restored(p,book)
 const won={...next,phase:'prize10',pool}
 return auto?apply(won,auto):won
}
export function validKpi(p,base){
 if(!atKpi(p))return p.kpiLog===undefined
 const frame=currentKpi(p)
 if(!frame||!frame.found.every(id=>p.discoveries.includes(id)))return false
 if(!settled(p))return ['active','loss'].includes(frame.battle.outcome)
 if(frame.battle.outcome!=='win'||!same(p.rescued,p.route.slice(0,7)))return false
 return same(resolveVictory(p,base,frame).pool,p.pool)
}
export function extendsKpi(old,p){
 if(!atKpi(old))return !atKpi(p)||old.phase==='room3'&&p.phase==='kpiOpening'&&
  same(old.thirdKitchen,p.thirdKitchen)
 if(!atKpi(p)||!same(old.thirdKitchen,p.thirdKitchen))return false
 if(paid(old)&&!same(old.claims,p.claims))return false
 if(paid(p)&&!settled(old)&&!previous(p))return false
 return extendsLog(old.kpiLog,p.kpiLog,settled(old))
}
export function kpiReturn(p){
 const base=beforeKpi(p),room=kitchenState(base),frame=currentKpi(p),win=kpiVictory(p)
 const reward=paid(p)?{team:win.team,choice:win.choice}:null
 const thirdKitchen={visit:3,events:[...base.thirdKitchen.events,['return',reward]]}
 const next={...base,phase:'room3',elapsed:0,branch:null,thirdKitchen}
 const preview={visit:3,from:p.phase,to:'room3',lost:{
  progress:p.kpiLog?.events.length??0,turn:frame.battle.heroes.turn,
  attempt:frame.attempt,won:!!win,rescued:[],upgrade:win?.choice??null,
  victories:win?[10]:[],unlocked:win?.unlocked??[],team:frame.choice.team,inactive:frame.choice.inactive,
  health:frame.battle.heroes.team.map(t=>({id:t.id,hp:t.hp}))},
  restored:{team:room.team,inactive:room.inactive,health:room.roster.map((id,i)=>({id,hp:base.pool[i].hp})),
   difficulty:base.difficulty,lowest:base.lowest,discoveries:base.discoveries.slice()},
  warning:'Vrátiš sa do tretej kuchynky. Postup od odchodu sa stratí. Objavy zostanú a odmenu za toho istého bossa nezískaš dvakrát.'}
 return {preview,next}
}
