import {firewall7,gateText} from './firewall7.mjs'
import {auditor7,auditText} from './auditor7.mjs'
import {team7,hit7,persistence7} from './team7.mjs'
export function fresh7(seed=0){
 return {seed:seed>>>0,boss:0,team:0,last:-10,used:[]}
}
const title={8:'firewall',9:'auditor'}
export function lookup7(stage,cue,n){
 const text=stage===8?gateText({cue},n):stage===9?auditText({cue},n):null
 return text?{id:'bd7.'+stage+'.'+cue+'.'+n%3,speaker:title[stage],text}:null
}
export function event7(r){
 return r.stage===8?firewall7(r):r.stage===9?auditor7(r):null
}
// Pure policy over a validated event. Never infer an attack from a turn number.
export function choose7(previous,r,{blocked=false,lookup=lookup7}={}){
 const e=event7(r)
 if(!e)return null
 const {stage,after}=r,h=after.battle.heroes,t=e.turn
 const state={...previous}
 const quiet=reason=>({state,lines:[],reason,event:e})
 if(blocked)return quiet('priority')
 if(e.outcome!=='active')return quiet(e.outcome)
 const id=hit7(r)
 const gap=t-state.last
 if(gap<2)return quiet('gap')
 const {boss,team,seed,used}=state
 const frac=h.boss/h.maxBoss
 const speak=(lines,meaning,kind)=>({
  state:{...state,[kind]:state[kind]+lines.length,last:t,used:[...used,meaning]},
  lines,meaning,reason:kind,event:e
 })
 const key=seed+stage*19+after.attempt*7
 const urgent=e.objection==='accepted'||e.transition||e.repair==='interrupted'
 const due=boss===0||boss===1&&(urgent||frac<=.80||t>=5)||
  boss===2&&(urgent&&frac<.61||frac<=(t<9 ? .52 : .48)||t>=15&&frac<.67||t>=20)||
  boss===3&&(frac<=(t<13 ? .21 : .15)||t>=43&&frac<.32||t>=53||stage===8&&gap>=15&&(team<2&&t>=24||t>=43)||e.objection==='accepted'&&frac<=.35)
 // A fresh protocol is announced only once it actually changes. Do not re-label
 // an objection, interruption or shortened attack as a different mechanic.
 const options=[e.cue]
 // Wait for the player's answer. A positive surcharge alone proves no waiver.
 if(stage===9&&r.move&&r.move[0]!=='end'&&e.objection==='offered')return quiet('pendingChoice')
 if(id&&e.phase===2&&boss===2&&frac<=.24&&team>0)options.push('low')
 if(stage===8&&e.next&&!e.repair&&!e.transition)options.splice(key%2,0,e.next)
 if(due&&boss<4){
  const cue=options.find(c=>c&&!used.includes(c))
  if(cue){
   const line=lookup(stage,cue,key+boss)
   if(!line?.text?.trim()||!line.id||line.speaker!==title[stage])return quiet('missing')
   return speak([line],cue,'boss')
  }
 }
 if(stage===8&&id&&team===1&&boss>=3&&t>=19&&gap>=10&&used.includes('hit.'+id)){
  return speak([{speaker:id,id:'bd7.'+id+'.persistence',text:persistence7[id]}],'persist.'+id,'team')
 }
 if(id&&team<2&&!used.includes('hit.'+id)){
  // The listener answers the current actor. No action is ascribed to the listener.
  const others=h.team.map(x=>x.id).filter(k=>k!==id).sort()
  const partner=others[key%others.length]
  const reply=(stage===9||t<=5)&&team===0&&key%13===0&&!e.transition&&!e.repeated
  const ready=team===0?(boss>=2||frac<=.58||t>=7):(frac<=.28||t>=21&&frac<.5||t>=32)
  if(ready&&(team||frac<.7||t>=8)&&(!due||boss>=3||gap>=3||boss===2&&team===0&&frac>.24)&&(!team||gap>=3||frac<.18)){
   return speak(team7(r,reply?partner:null),'hit.'+id,'team')
  }
 }
 return quiet(boss===4&&team===2?'limit':e.cue&&used.includes(e.cue)?'repeat':
   e.cue||id?'reserve':'noCue')
}
