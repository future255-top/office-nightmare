// Browser-safe opt-in replacement factory. Host supplies modules, root and time.
import {ledger5} from './ledger5.mjs'
import {opening4} from './opening4.mjs'
import {channels6} from './content6.mjs'
import {current} from './ledger5.mjs'
export function story7(deps,opt={}){
 const {Source,Flow,Journal,Meeting,Reward,RoomStory,cards}=opt
 const use=!!(Source&&Flow&&Journal&&Meeting&&Reward&&RoomStory)
 const ch=use?channels6({...deps,...opt,Journal:{...Journal,answer:Meeting.acknowledge}}):{}
 const api=ledger5(deps,ch),entry=opening4(deps,ch)
 const advance=(db,c,a)=>entry.step(db,c,a,use&&a.type==='inbox'?ch.bind(c):undefined)
 function inspect(root,slot){
   const s=root.slots[slot-1]?.current
   if(!s)return null
   const p=api.restore(s,root.revision),d=s.dialogue
   const b=use&&d?.version===6&&!d.suspended&&d.book.phase===p.phase?d.book:null
   const x=b&&Journal.nextText(b,{optional:true})
   const cursor=x?{run:s.run,seq:d.seq,id:x.id,status:x.status,at:x.at}:null
   return structuredClone({revision:root.revision,run:s.run,phase:p.phase,cursor,
     text:x?Flow.dispatch(b,{optional:true}):null,rewards:b?Reward.offers(deps.P,cards,p,b):[],
     next:b?Meeting.firewallReady(deps.P,p,b):null})
 }
 async function step(db,cmd,action){
   const root=await db.read(),row=root.slots[cmd.slot-1],s=row?.current,d=s?.dialogue
   if(use&&s?.run===cmd.run&&root.revision===cmd.expected&&
     !row.receipts.some(r=>r.id===cmd.id)&&d?.version===6&&!d.suspended){
     const x=Journal.nextText(d.book)
     if(x&&(x.kind==='story'||x.kind==='conversation'||action[0]==='commitMeetingReward'))throw Error('TEXT_PENDING')
     if(action[0]==='confirmMeeting'&&!RoomStory.departure(d.book))throw Error('KITCHEN_PENDING')
     if(action[0]==='confirmFirewall'&&!Meeting.firewallReady(deps.P,current(s),d.book))throw Error('TEXT_PENDING')
   }
   return api.step(db,cmd,action)
 }
 async function answer(db,cmd,op,token){
   if(!use)throw Error('NO_CONTENT')
   return ch.interact(db,cmd,api.codecs,op,token)
 }
 return {...api,create:entry.create,advance,inspect,answer,step}
}
