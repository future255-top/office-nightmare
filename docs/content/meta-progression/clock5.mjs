import {check,count} from './catalog.mjs'
import {token} from './contracts.mjs'
import {slotOK} from './campaign.mjs'
import {change} from './storage.mjs'
// tick = integer milliseconds on one monotonic clock, never Date.now().
export function active(root){
 const live=root.slots.filter(r=>r?.current.clock5)
 check(live.length<=1,'CLOCK_CONFLICT')
 return live[0]?.current
}
function accrue(s,tick,session){
 const clock=s.clock5
 check(token(session)&&session===clock.session,'NOT_OWNER')
 check(count(tick)&&tick>=clock.mark,'CLOCK_ORDER')
 const next=s.playedMs+(tick-clock.mark)
 check(Number.isSafeInteger(next),'CLOCK_OVERFLOW')
 s.playedMs=next
 clock.mark=tick
}
export function credit(root,cmd,s){
 const prior=active(root)
 if(prior){
   check(prior.run===cmd.run&&s.clock5?.session===prior.clock5.session,'INACTIVE')
   accrue(s,cmd.tick,cmd.session)
 }else check(cmd.tick===undefined&&cmd.session===undefined,'PAUSED')
}
export async function clock(db,{expected,slot,run,session,tick,type}){
 check(slotOK(slot)&&token(session)&&count(tick),'CLOCK')
 return change(db,expected,root=>{
   const target=root.slots[slot-1]?.current
   check(target?.run===run,'WRONG_RUN')
   const prior=active(root)
   if(type==='recover'){
     // Fresh process. Never add time between the last durable tick and restart.
     check(prior?.clock5.session!==session,'OLD_SESSION')
     if(prior)delete prior.clock5
   }else if(type==='resume')check(!prior,'BUSY')
   else{
     check(prior&&['pause','tick','switch'].includes(type),'PAUSED')
     check(type==='switch'||prior===target,'INACTIVE')
     accrue(prior,tick,session)
     if(type!=='tick')delete prior.clock5
     if(type!=='switch')return root
   }
   target.clock5={session,mark:tick}
   return root
 })
}
