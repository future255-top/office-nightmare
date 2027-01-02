import {atFirewall,beforeFirewall,firewallAttempt,firewallTeams,firewallLoadout} from './firewall-opening.mjs'
import {meetingVictory,meetingReturn} from './meeting-path.mjs'
import {masteryClaim} from './mastery-claim.mjs'
import {poolIds,routeIds} from './opening-rewards.mjs'
import {inventory,recordVictory,rewardChoices} from './progression.mjs'
import {attemptLog,readEvents,extendsLog} from './attempt-log.mjs'
import {recoverParty} from '../live/opening-recovery.mjs'
import {replayFirewall} from '../live/firewall-rules.mjs'
import {limit} from '../../docs/simulations/k29-injury.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const paid=p=>p.phase==='firewallDone'
const settled=p=>p.phase==='prize8'||paid(p)
const replay=attemptLog(replayFirewall)
function helpFor(base,gear){
 const ids=poolIds(base),team=gear.team.map(id=>base.pool[ids.indexOf(id)])
 return ['none',...(team.some(t=>t.hp<limit(t))?['hp']:[]),'energy',...gear.active.map(c=>['card',c.key])]
}
function history(base,selected,events){
 if(!selected||Object.keys(selected).length!==2||selected.changes===undefined)throw Error('Neplatná voľba')
 const initial=firewallLoadout(base,selected.team,selected.changes)
 if(!initial)throw Error('Chýba tím')
 return replay(events,base.difficulty,initial,(gear,attempt,help)=>{
  if(!gear||!helpFor(base,gear).some(h=>same(h,help)))throw Error('Neplatná pomoc')
  return firewallAttempt(base,gear,attempt,help)
 },(gear,team,changes)=>firewallLoadout(base,team,changes,gear.inactive))
}
export function currentFirewall(p){
 if(!atFirewall(p))return null
 try{
  if(p.phase==='firewallOpening'&&p.firewallLog!==undefined)return null
  return history(beforeFirewall(p),p.firewallChoice,p.phase==='firewallOpening'?[]:readEvents(p.firewallLog))
 }catch{return null}
}
export function firewallRetryOptions(p,team,changes={}){
 if(p?.phase!=='firewall')return null
 const frame=currentFirewall(p)
 if(frame?.battle.outcome!=='loss')return null
 const base=beforeFirewall(p)
 if(team===undefined)return firewallTeams(base)
 try{
  const gear=firewallLoadout(base,team,changes,frame.choice.inactive)
  return gear?{...gear,help:helpFor(base,gear)}:null
 }catch{return null}
}
function victory(base,frame){
 const {team,inactive}=frame.choice,ids=poolIds(base)
 const life=frame.battle.heroes.team.map(t=>t.hp)
 const recovery=recoverParty(8,base.pool,team.map(id=>ids.indexOf(id)),life,[],base.difficulty)
 const won=recordVictory(meetingVictory(base).book,8,team,routeIds(base),base.run.seed)
 return {...won,team,inactive,pool:recovery.pool,down:recovery.down.map(i=>ids[i])}
}
const {previous,claimFor,settle,restored,offered}=masteryClaim(8,5)
function resolveVictory(p,base,frame){
 return settle(p,victory(base,frame),paid(p))
}
export function firewallVictory(p){
 if(!atFirewall(p)||!settled(p))return null
 const frame=currentFirewall(p)
 if(frame?.battle.outcome!=='win')return null
 try{return resolveVictory(p,beforeFirewall(p),frame)}catch{return null}
}
export function firewallInventory(p,hero){
 if(!atFirewall(p)||!poolIds(p).includes(hero))return []
 const win=settled(p)?firewallVictory(p):meetingVictory(beforeFirewall(p))
 const choice=settled(p)?win:currentFirewall(p)?.choice
 return win&&choice?inventory(win.book,hero,choice.inactive):[]
}
export function firewallRewards(p){
 if(p?.phase!=='prize8')return []
 const win=firewallVictory(p)
 return win?rewardChoices(win.book):[]
}
export function firewallClaim(p){
 return atFirewall(p)?{stage:8,previous:previous(p),confirmed:paid(p)?firewallVictory(p)?.choice:null}:null
}
function apply(p,choice){
 return {...p,phase:'firewallDone',claims:[...p.claims,claimFor(choice)]}
}
export function proposeFirewallReward(p,choice){
 if(!offered(firewallRewards(p),choice))return null
 return apply(p,choice)
}
export function proposeFirewallMove(p,move){
 if(!atFirewall(p)||settled(p)||!Array.isArray(move)||move[0]==='draw')return null
 const base=beforeFirewall(p),events=[...(p.firewallLog?.events??[]),structuredClone(move)]
 const frame=history(base,p.firewallChoice,events)
 if(frame.battle.outcome==='draw')events.push(['draw'])
 const discoveries=[...new Set([...p.discoveries,...frame.found])]
 const next={...p,phase:'firewall',firewallLog:{v:1,events},discoveries}
 if(frame.battle.outcome!=='win')return next
 const {pool,book}=victory(base,frame),auto=restored(p,book)
 const won={...next,phase:'prize8',pool}
 return auto?apply(won,auto):won
}
export function validFirewall(p,base){
 if(!atFirewall(p))return p.firewallChoice===undefined&&p.firewallLog===undefined
 const frame=currentFirewall(p)
 if(!frame||!frame.found.every(id=>p.discoveries.includes(id)))return false
 if(!settled(p))return ['active','loss'].includes(frame.battle.outcome)
 if(frame.battle.outcome!=='win'||!same(p.rescued,p.route.slice(0,7)))return false
 return same(resolveVictory(p,base,frame).pool,p.pool)
}
export function extendsFirewall(old,p){
 if(!atFirewall(old))return !atFirewall(p)||old.phase==='meetingDone'&&p.phase==='firewallOpening'
 if(!atFirewall(p)||!same(old.firewallChoice,p.firewallChoice))return false
 if(paid(old)&&!same(old.claims,p.claims))return false
 if(paid(p)&&!settled(old)&&!same(previous(p),firewallVictory(p)?.choice))return false
 return extendsLog(old.firewallLog,p.firewallLog,settled(old))
}
export function firewallReturn(p){
 const base=beforeFirewall(p),plan=meetingReturn(base),frame=currentFirewall(p)
 const {team,inactive}=frame.choice,win=firewallVictory(p),lost=plan.preview.lost
 if(paid(p))plan.next.secondKitchen.events.at(-1).push({team,choice:win.choice})
 plan.preview.from=p.phase
 Object.assign(lost,{team,inactive,turn:frame.battle.heroes.turn,attempt:frame.attempt,
  progress:lost.progress+(p.firewallLog?.events.length??0),won:!!win,
  victories:win?[7,8]:[7],upgrades:[lost.upgrade,...(paid(p)?[win.choice]:[])],
  unlocked:[...lost.unlocked,...(win?.unlocked??[])],
  health:frame.battle.heroes.team.map(t=>({id:t.id,hp:t.hp}))})
 return plan
}
