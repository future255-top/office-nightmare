import {kitchenState} from './second-kitchen.mjs'
import {encounterDeal} from './encounter-deal.mjs'
import {meeting} from '../../docs/simulations/b4/meeting.mjs'
import {meetingFirst} from '../live/meeting-rules.mjs'

import {poolIds,rescueHealth} from './opening-rewards.mjs'
import {recruit} from '../../docs/simulations/k29-injury.mjs'

export const atMeeting=p=>['meetingOpening','meeting','free7','meetingDone'].includes(p?.phase)
export function beforeMeeting(p){
 if(!atMeeting(p))return p
 const {meetingLog,...base}=p
 base.phase='room2'
 if(['free7','meetingDone'].includes(p.phase)){
  base.rescued=p.rescued.slice(0,6)
  base.pool=poolIds(base).map(id=>recruit(rescueHealth(id)))
  if(p.phase==='meetingDone')base.claims=p.claims.slice(0,4)
 }
 return base
}
export function meetingAttempt(base,gear,attempt=0,choice='none'){
 const {state,seed,aid}=encounterDeal(base,gear,{stage:7,maximum:meeting.maxHp,attempt,choice})
 Object.assign(state.opening,{swapped:null,spoke:[],discussionBonus:0})
 state.previousHero=null
 return {...meetingFirst(state,base.difficulty,seed),seed,aid}
}
export function meetingEntry(p){
 if(p?.phase!=='meetingOpening'||p.meetingLog!==undefined)return null
 try{
  const base=beforeMeeting(p),gear=kitchenState(base)
  if(!gear||gear.difficulty!==base.difficulty||gear.lowest!==base.lowest)return null
  const {battle,announcement}=meetingAttempt(base,gear)
  return {battle,announcement}
 }catch{return null}
}
