import {atMeeting,beforeMeeting,meetingAttempt} from './meeting-opening.mjs'
import {kitchenState,kitchenTeams,rewardIdentity} from './second-kitchen.mjs'
import {gear} from './first-kitchen.mjs'
import {poolIds,routeIds,rescueHealth} from './opening-rewards.mjs'
import {inventory,recordVictory,confirmUpgrade,rewardChoices} from './progression.mjs'
import {attemptLog,readEvents,extendsLog} from './attempt-log.mjs'
import {recoverParty} from '../live/opening-recovery.mjs'
import {replayMeeting} from '../live/meeting-rules.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const paid=p=>p.phase==='meetingDone'
const settled=p=>p.phase==='free7'||paid(p)
const replay=attemptLog(replayMeeting)
// Kitchen 2 restores everyone to full health, even after changing the team.
const helpFor=g=>['none','energy',...g.active.map(c=>['card',c.key])]
function revise(base,book,prev,team,changes){
 return gear(book,kitchenTeams(base),prev.inactive,team,changes,base.discoveries)
}
function history(base,events){
 const {team,active,inactive,book}=kitchenState(base)
 return replay(events,base.difficulty,{team,active,inactive},(choice,attempt,help)=>{
  if(!helpFor(choice).some(h=>same(h,help)))throw Error('Neplatná pomoc')
  return meetingAttempt(base,choice,attempt,help)
 },(choice,team,changes)=>revise(base,book,choice,team,changes))
}
export function currentMeeting(p){
 if(!atMeeting(p))return null
 try{
  if(p.phase==='meetingOpening'&&p.meetingLog!==undefined)return null
  return history(beforeMeeting(p),p.phase==='meetingOpening'?[]:readEvents(p.meetingLog))
 }catch{return null}
}
export function meetingRetryOptions(p,team,changes={}){
 if(p?.phase!=='meeting')return null
 const frame=currentMeeting(p)
 if(frame?.battle.outcome!=='loss')return null
 const base=beforeMeeting(p)
 if(team===undefined)return kitchenTeams(base)
 try{
  const choice=revise(base,kitchenState(base).book,frame.choice,team,changes)
  return {...choice,help:helpFor(choice)}
 }catch{return null}
}
function victory(base,frame){
 const {team,inactive}=frame.choice,hero=base.route[6],ids=poolIds(base)
 const life=frame.battle.heroes.team.map(t=>t.hp)
 const recovery=recoverParty(7,base.pool,team.map(id=>ids.indexOf(id)),life,[rescueHealth(hero)],base.difficulty)
 const won=recordVictory(kitchenState(base).book,7,team,routeIds(base),base.run.seed)
 return {...won,team,inactive,hero,pool:recovery.pool,down:recovery.down.map(i=>ids[i])}
}
const previous=p=>p.secondKitchen.events.findLast(e=>e[0]==='return'&&e[1])?.[1].choice??null
const claimFor=({key,tier,branch})=>tier==='III'?{kind:tier,key,branch}:{kind:tier,key}
function restored(p,book){
 const old=previous(p)
 return old&&rewardChoices(book).some(c=>same(rewardIdentity(c),old))?old:null
}
function resolveVictory(p,base,frame){
 const win=victory(base,frame),auto=restored(p,win.book)
 if(!paid(p)){
  if(auto)throw Error('Chýba obnovená odmena')
  return win
 }
 const claim=p.claims[4]
 const choice=rewardIdentity({key:claim.key,tier:claim.kind,branch:claim.branch})
 if(p.claims.length!==5||!same(claimFor(choice),claim)||auto&&!same(choice,auto))
  throw Error('Neplatná siedma odmena')
 return {...win,choice,book:confirmUpgrade(win.book,choice)}
}
export function meetingVictory(p){
 if(!atMeeting(p)||!settled(p))return null
 const frame=currentMeeting(p)
 if(frame?.battle.outcome!=='win')return null
 try{return resolveVictory(p,beforeMeeting(p),frame)}catch{return null}
}
export function meetingInventory(p,hero){
 if(!atMeeting(p)||!poolIds(p).includes(hero))return []
 const win=settled(p)?meetingVictory(p):kitchenState(beforeMeeting(p))
 const choice=settled(p)?win:currentMeeting(p)?.choice
 return win&&choice?inventory(win.book,hero,choice.inactive):[]
}
export function meetingRewards(p){
 if(p?.phase!=='free7')return []
 const win=meetingVictory(p)
 return win?rewardChoices(win.book):[]
}
export function meetingClaim(p){
 return atMeeting(p)?{stage:7,previous:previous(p),confirmed:paid(p)?meetingVictory(p)?.choice:null}:null
}
function apply(p,choice){
 return {...p,phase:'meetingDone',claims:[...p.claims,claimFor(choice)]}
}
export function proposeMeetingReward(p,choice){
 if(!choice||!meetingRewards(p).some(o=>same(o,choice)||same(rewardIdentity(o),choice)))return null
 return apply(p,choice)
}
export function proposeMeetingMove(p,move){
 if(!atMeeting(p)||settled(p)||!Array.isArray(move)||move[0]==='draw')return null
 const base=beforeMeeting(p),events=[...(p.meetingLog?.events??[]),structuredClone(move)]
 const frame=history(base,events)
 if(frame.battle.outcome==='draw')events.push(['draw'])
 const discoveries=[...new Set([...p.discoveries,...frame.found])]
 const next={...p,phase:'meeting',meetingLog:{v:1,events},discoveries}
 if(frame.battle.outcome!=='win')return next
 const {pool,book}=victory(base,frame),auto=restored(p,book)
 const won={...next,phase:'free7',pool,rescued:p.route.slice(0,7)}
 return auto?apply(won,auto):won
}
export function validMeeting(p,base){
 if(!atMeeting(p))return p.meetingLog===undefined
 const frame=currentMeeting(p)
 if(!frame||!frame.found.every(id=>p.discoveries.includes(id)))return false
 if(!settled(p))return ['active','loss'].includes(frame.battle.outcome)
 if(frame.battle.outcome!=='win'||!same(p.rescued,p.route.slice(0,7)))return false
 return same(resolveVictory(p,base,frame).pool,p.pool)
}
export function extendsMeeting(old,p){
 if(!atMeeting(old))return !atMeeting(p)||old.phase==='room2'&&p.phase==='meetingOpening'&&
  same(old.secondKitchen,p.secondKitchen)
 if(!atMeeting(p)||!same(old.secondKitchen,p.secondKitchen))return false
 if(paid(old)&&!same(old.claims,p.claims))return false
 if(paid(p)&&!settled(old)&&!previous(p))return false
 return extendsLog(old.meetingLog,p.meetingLog,settled(old))
}
export function meetingReturn(p){
 const base=beforeMeeting(p),room=kitchenState(base),frame=currentMeeting(p),win=meetingVictory(p)
 const reward=paid(p)?{team:win.team,choice:win.choice}:null
 const secondKitchen={visit:2,events:[...base.secondKitchen.events,['return',reward]]}
 const next={...base,phase:'room2',elapsed:0,branch:null,secondKitchen}
 const preview={visit:2,from:p.phase,to:'room2',lost:{
  progress:p.meetingLog?.events.length??0,turn:frame.battle.heroes.turn,
  attempt:frame.attempt,won:!!win,rescued:p.rescued.slice(6),upgrade:win?.choice??null,
  victories:win?[7]:[],unlocked:win?.unlocked??[],team:frame.choice.team,inactive:frame.choice.inactive,
  health:frame.battle.heroes.team.map(t=>({id:t.id,hp:t.hp}))},
  restored:{team:room.team,inactive:room.inactive,health:room.roster.map((id,i)=>({id,hp:base.pool[i].hp})),
   difficulty:base.difficulty,lowest:base.lowest,discoveries:base.discoveries.slice()},
  warning:'Vrátiš sa do druhej kuchynky. Postup od odchodu sa stratí. Objavy zostanú a odmenu za toho istého bossa nezískaš dvakrát.'}
 return {preview,next}
}
