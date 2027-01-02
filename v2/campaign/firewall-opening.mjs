import {meetingVictory} from './meeting-path.mjs'
import {poolIds,routeIds} from './opening-rewards.mjs'
import {prepareCards} from './progression.mjs'
import {partyOptions} from '../../docs/simulations/b3-parties.mjs'
import {encounterDeal} from './encounter-deal.mjs'
import {firewallHP,firewallFirst} from '../live/firewall-rules.mjs'

export const atFirewall=p=>p?.phase==='firewallOpening'
export function beforeFirewall(p){
 if(!atFirewall(p))return p
 const {firewallChoice,...base}=p
 return {...base,phase:'meetingDone'}
}
export function firewallHealth(p,win){
 return Object.fromEntries(poolIds(p).map((id,i)=>[id,{hp:p.pool[i].hp,
  wound:p.pool[i].wound,down:win.down.includes(id)}]))
}
function teams(p,win){
 return partyOptions(routeIds(p),7,{health:firewallHealth(p,win)}).map(t=>t.members.slice())
}
export function firewallTeams(p){
 if(p?.phase!=='meetingDone')return []
 const win=meetingVictory(p)
 return win?teams(p,win):[]
}
export function firewallLoadout(p,team,changes,inactive){
 const win=meetingVictory(p)
 if(!win||win.book.pending||!Array.isArray(team)||team.length!==3||
    !teams(p,win).some(ids=>ids.every(id=>team.includes(id))))return null
 const cards=prepareCards(win.book,team,inactive??win.inactive,changes,p.discoveries)
 return {...cards,team:team.slice(),life:team.map(id=>p.pool[poolIds(p).indexOf(id)].hp)}
}
export function previewFirewall(p,team,changes={}){
 if(p?.phase!=='meetingDone')return null
 try{return firewallLoadout(p,team,changes)}catch{return null}
}
export function proposeFirewall(p,{team,changes}){
 const gear=previewFirewall(p,team,changes)
 if(!gear)return null
 return {...p,phase:'firewallOpening',firewallChoice:{team:gear.team,changes:structuredClone(changes)}}
}
export function firewallAttempt(base,gear,attempt=0,choice='none'){
 // D5 retains draw index 11 for Firewall, the first added encounter.
 const {state,seed,aid}=encounterDeal(base,gear,{stage:8,maximum:firewallHP,drawIndex:11,attempt,choice})
 return {...firewallFirst(state,base.difficulty,seed),seed,aid}
}
export function firewallEntry(p){
 if(p?.phase!=='firewallOpening'||p.firewallLog!==undefined)return null
 try{
  const base=beforeFirewall(p)
  if(Object.keys(p.firewallChoice).length!==2||p.firewallChoice.changes===undefined)return null
  const gear=firewallLoadout(base,p.firewallChoice.team,p.firewallChoice.changes)
  if(!gear)return null
  const {battle,announcement}=firewallAttempt(base,gear)
  return {battle,announcement}
 }catch{return null}
}

export function validFirewall(p){
 if(!atFirewall(p))return p.firewallChoice===undefined&&p.firewallLog===undefined
 return !!firewallEntry(p)
}
export function extendsFirewall(old,p){
 if(!atFirewall(old))return !atFirewall(p)||old.phase==='meetingDone'&&p.phase==='firewallOpening'
 return atFirewall(p)&&JSON.stringify(old.firewallChoice)===JSON.stringify(p.firewallChoice)
}
