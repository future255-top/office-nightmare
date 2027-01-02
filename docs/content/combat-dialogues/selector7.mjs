import {firewall7,gateText} from './firewall7.mjs'
import {auditor7,auditText} from './auditor7.mjs'
import {team7,hit7} from './team7.mjs'
export function fresh7(seed=0){
 return {seed:seed>>>0,boss:0,team:0,last:-10,used:[],ally:null}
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
 const state={...previous,ally:null}
 const quiet=reason=>({state,lines:[],reason,event:e})
 if(blocked)return quiet('priority')
 if(e.outcome!=='active')return quiet(e.outcome)
 const id=hit7(r),partner=previous.ally?.turn===t?previous.ally.id:null
 if(id)state.ally={id,turn:t}
 const gap=t-state.last
 if(gap<2)return quiet('gap')
 const {boss,team,seed,used}=state
 const frac=h.boss/h.maxBoss
 const speak=(lines,meaning,kind)=>({
  state:{...state,[kind]:state[kind]+lines.length,last:t,used:[...used,meaning],ally:null},
  lines,meaning,reason:kind,event:e
 })
 const key=seed+stage*19+after.attempt*7
 const urgent=e.objection==='accepted'||e.transition||e.repair==='interrupted'
 const due=boss===0||boss===1&&(urgent||frac<=.80||t>=5)||
  boss===2&&(urgent&&frac<.61||frac<=(t<9?.52:.48)||t>=15)||
  boss===3&&(frac<=.21||t>=30||e.objection==='accepted'&&frac<=.35)
 // A fresh protocol is announced only once it actually changes. Do not re-label
 // an objection, interruption or shortened attack as a different mechanic.
 const options=[e.cue]
 if(stage===8&&e.next&&!e.repair&&!e.transition)options.splice(key%2,0,e.next)
 if(due&&boss<4){
  const cue=options.find(c=>c&&!used.includes(c))
  if(cue){
   const line=lookup(stage,cue,key+boss)
   if(!line?.text?.trim()||!line.id||line.speaker!==title[stage])return quiet('missing')
   return speak([line],cue,'boss')
  }
 }
 if(id&&team<2&&!used.includes('hit.'+id)){
  const reply=partner&&team===0&&previous.seed%10===0
  const ready=team===0?(boss>=2||frac<=.58||t>=7):(frac<=.28||t>=21&&frac<.5)
  if(ready&&(team||frac<.7||t>=8)&&(!due||boss>=3||gap>=3||boss===2&&team===0&&frac>.24)&&(!team||gap>=3||frac<.18)){
   return speak(team7(r,reply?partner:null),'hit.'+id,'team')
  }
 }
 return quiet(boss===4&&team===2?'limit':e.cue&&used.includes(e.cue)?'repeat':
   e.cue||id?'reserve':'noCue')
}
