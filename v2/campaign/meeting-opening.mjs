import {kitchenState} from './second-kitchen.mjs'
import {encounterDeal} from './encounter-deal.mjs'
import {meeting} from '../../docs/simulations/b4/meeting.mjs'
import {meetingFirst} from '../live/meeting-rules.mjs'

export const atMeeting=p=>p?.phase==='meetingOpening'
export function beforeMeeting(p){
 return atMeeting(p)?{...p,phase:'room2'}:p
}
export function meetingAttempt(base,gear,attempt=0,choice='none'){
 const {state,seed,aid}=encounterDeal(base,gear,{stage:7,maximum:meeting.maxHp,attempt,choice})
 Object.assign(state.opening,{swapped:null,spoke:[],discussionBonus:0})
 state.previousHero=null
 return {...meetingFirst(state,base.difficulty,seed),seed,aid}
}
export function meetingEntry(p){
 if(!atMeeting(p)||p.meetingLog!==undefined)return null
 try{
  const base=beforeMeeting(p),gear=kitchenState(base)
  if(!gear||gear.difficulty!==base.difficulty||gear.lowest!==base.lowest)return null
  const {battle,announcement}=meetingAttempt(base,gear)
  return {battle,announcement}
 }catch{return null}
}
export function validMeeting(p){
 return p.meetingLog===undefined&&(!atMeeting(p)||!!meetingEntry(p))
}
export function extendsMeeting(old,p){
 if(!atMeeting(old))return !atMeeting(p)||old.phase==='room2'&&
  JSON.stringify(old.secondKitchen)===JSON.stringify(p.secondKitchen)
 return atMeeting(p)&&JSON.stringify(old.secondKitchen)===JSON.stringify(p.secondKitchen)
}
