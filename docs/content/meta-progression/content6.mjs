// Local, optional journal in ON/1. Only a successful CAS can expose an offer.
// KS seq, BD session revision and the host's root revision have distinct meanings.
import {check} from './catalog.mjs'
import {submit} from './autosave.mjs'
import {current,scratch} from './ledger5.mjs'
const json=x=>JSON.parse(JSON.stringify(x))
const tag=(s,cmd)=>JSON.stringify([s.run,cmd.slot,cmd.expected+1,cmd.id])
export function channels6({P,Live,Opening,Inbox,limits,Source,Flow,Journal,BD,Session,meetingVoice,recipes,onContentError}){
 const host={path:P,combat:Live,rewards:Opening,inbox:Inbox,limits}
 function voice(d){
   if(!d.voice)return null
   const v=Session.session5(d.cfg,{profile:d.run,saved:d.voice,revision:d.voiceRevision})
   check(v,'BD_REVISION')
   return v
 }
 function dialogue(d,s){
   if(d.version!==6||d.run!==s.run||!d.rev)return false
   const journal=Journal.resume(JSON.stringify(d.book),s.run,d.seq)
   const phase=current(s).phase
   if(d.suspended&&journal.phase==='meetingDone'&&/^(firewall(Opening|Done)?|prize8|auditor(Opening|Done)?)$/.test(phase))
     return !d.cfg&&!d.voice
   if(journal.phase!==phase&&!(journal.phase==='room2'&&['meetingOpening','meeting','free7','meetingDone'].includes(phase)))return false
   if(d.voice&&((Session&&!voice(d))||d.cfg.campaignId!==s.run||d.voice.revision!==d.voiceRevision))return false
   return true
 }
 function prepare(s,p,q,action,cmd){
   const old=s.dialogue,run=s.run,rev=tag(s,cmd)
   if(!old&&q.phase!=='inboxOpening')return null
   if(old&&old.version!==6)return old
   // Retain the last supported journal. Rejoin it on the actual room2 return.
   const returning=old?.suspended&&old.book.phase==='meetingDone'&&q.phase==='room2'&&action[0]==='kitchenReturn'
   if(!Source.stageOf(q.phase)||(!Source.stageOf(p.phase)&&!returning))
     return old?{...old,rev,voice:null,cfg:null,voiceRevision:null,suspended:q.phase!=='room2'}:null
   const db=scratch(P,p)
   // Mirror the already prepared Path result. No second application of the move.
   const x=Source.confirmed(host,db,p,()=>{db.setItem(P.checkpoint,JSON.stringify(q));return q})
   check(x,'NO_SOURCE')
   if(returning)x.event.back=true
   const previous=old?.book??Journal.journal(run),seq=previous.seq+1
   const book=Flow.project(host,previous,{...x,seq})
   check(book.seq===seq,'KS_ORDER')
   const d={version:6,run,rev,book,seq,cfg:null,voice:null,voiceRevision:null,heard:old?.heard??null}
   const [op,move]=action
   const seven=meetingVoice&&['confirmMeeting','commitMeeting'].includes(op)
   if(BD&&Session&&(seven||/^(inbox|dashboard|query|sas)(Opening)?$/.test(q.phase)||/^free[3-6]$/.test(q.phase))){
    try{
     const r=BD.readCommit(P,db,{source:'commit',prior:p,state:q,stage:x.event.stage,
        recipes,move:op.startsWith('commit')?move:undefined})
     check(r,'BD_SOURCE')
     const restart=!r.move||r.reset
     const cfg=restart?BD.config5(r,{run,seed:17,timing:'salient'}):old.cfg
     const v=restart?Session.session5(cfg,{profile:run,heard:d.heard,prior:old?.voice?voice(old).memory():undefined}):voice(old)
     const busy=Flow.dispatch(book).owner!=='quiet'||book.used===book.window
     if(seven){
       const lock=meetingVoice.routeVoice(v,r,{window:book.window,revision:cmd.expected+1,
         confirmed:true,owner:busy?'KS':'quiet'},restart?null:old.lock)
       check(lock,'BD_ORDER')
       d.lock=lock.lock
       // KS persists this window across moves. A later guide in the same
       // turn must respect the BD claim, even after a crash before take.
       if(d.lock.owner==='BD')book.used=book.window
     }else check(v?.accept(r,busy),'BD_ORDER')
     Object.assign(d,{cfg,voice:v.save(rev),voiceRevision:rev,heard:v.heard()})
    }catch(error){onContentError?.(error)}
   }
   return json(d)
 }
 // The host chooses whether a missing optional module mutes content or fails a test.
 function stage(s,p,q,action,cmd){
   try{return prepare(s,p,q,action,cmd)}catch(error){
     onContentError?.(error)
     // Do not discard a journal the host has already committed.
     if(s.dialogue?.version===6)throw error
     return null
   }
 }
 const bind=cmd=>({state:s,p,next})=>{s.dialogue=stage(s,p,json(next),['confirmInbox'],cmd)}
 const pending=new WeakMap()
 async function interact(db,cmd,codecs,op,token){
   const receipt={...cmd,kind:'dialogue',intent:JSON.stringify([op,token??null])}
   let live
   const out=await submit(db,receipt,s=>{
     const d=s.dialogue
     check(d?.version===6&&!d.suspended,'NO_CONTENT')
     const rev=tag(s,cmd)
     let output=null
     if(['offer','next','skip'].includes(op)){
       const after=Journal.answer(d.book,{...token,type:op})
       check(after!==d.book,'STALE_CURSOR')
       d.book=after
     }else{
       check(['pause','take','ack'].includes(op),'OP')
       const prior=pending.get(db)
       const v=op==='ack'?prior?.v:voice(d)
       check(v,'EXPIRED')
       if(op==='take'){
         check(Flow.dispatch(d.book).owner==='quiet'&&(!d.lock||d.lock.owner==='BD'),'BUSY')
         output=v.offer(d.voice.view)
         if(output)live={v,rev,expected:cmd.expected+1,slot:cmd.slot,run:s.run}
       }else if(op==='ack'){
         check(prior.rev===d.rev&&prior.expected===cmd.expected&&prior.run===s.run&&prior.slot===cmd.slot&&v.ack(token,d.voice.view),'EXPIRED')
       }else v.skip()
       d.voice=v.save(rev)
       d.voiceRevision=rev
       d.heard=v.heard()
     }
     d.rev=rev
     return {state:s,output}
   },codecs)
   if(!out.duplicate){
     if(live)pending.set(db,live)
     else pending.delete(db)
   }
   return out
 }
 return {dialogue,stage,bind,interact}
}
