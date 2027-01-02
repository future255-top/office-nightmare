import {check} from './catalog.mjs'
import {submit} from './autosave.mjs'
import {scratch,current,same} from './ledger5.mjs'
import {digest} from './transfer.mjs'
const stages=['queued','delivered','acknowledged','consumed']
const stamp=s=>s.path4?.log.length+'/'+digest(JSON.stringify(current(s)))
const json=v=>JSON.parse(JSON.stringify(v))
// Stage optional content only against a durable position. The caller supplies
// the original receipt instead of paying for a second combat action.
export function channels5({P,Live,Opening,Inbox,limits,Client,Lesson,Priority}){
 const source={path:P,combat:Live,rewards:Opening,inbox:Inbox,limits}
 function open(saved){
   const b=Client.clientBridge(saved.config,null,saved)
   check(!b.status().fault,'BD42')
   return b
 }
 function dialogue(d,s){
   if(d.version!=='MP5'||d.context.run!==s.run||d.context.seq!==d.joint.state.seq)return false
   if(d.voice&&open(d.voice).status().seq!==d.view.seq)return false
   return !d.item||stages.includes(d.item.status)
 }
 function stage(db,cmd,codecs,{before,receipt,mode='first'}={}){
   return submit(db,{...cmd,kind:'dialogue',intent:'project/'+cmd.expected},s=>{
     check(s.path4&&!s.study,'UNSUPPORTED_PHASE')
     const p=current(s),old=s.dialogue,mark=stamp(s)
     check(mark!==old?.mark,'ALREADY_STAGED')
     const run=s.run,seq=(old?.context.seq??0)+1
     const c=Lesson.liveContext(source,scratch(P,p),p,old?.context??null,{run,seq,before,receipt})
     check(c,'KS47')
     const joint=Priority.deliver(old?.joint??Priority.session(run,mode),c)
     const b={version:'MP5',mark,context:c,joint,voice:null,view:null,item:null}
     const prior=before??p
     if(['hydra','keeper'].includes(prior.phase)&&!P.openingHand(prior)&&!c.draw){
       const ctx=Live.context(prior.run)
       const cfg=Client.clientConfig(prior,ctx,{profile:run,draws:c.replay??0,seed:17,timing:'salient',personal:true})
       const bridge=old?.voice?.config.battleId===cfg.battleId?open(old.voice):Client.clientBridge(cfg)
       const event=bridge.accept({source:'commit',written:true,kind:receipt?'action':'start',seq:bridge.status().seq+1,
         battleId:cfg.battleId,prior,current:p,ctx,frame:receipt,scene:!!joint.owner})
       check(event,'BD_RECEIPT')
       b.voice=bridge.save()
       b.view=event.view
     }
     if(joint.owner==='tutor'||(!joint.owner&&b.voice&&open(b.voice).status().pending))
       b.item={key:run+'/'+cmd.id,status:'queued',channel:joint.owner?'tutor':'voice'}
     s.dialogue=json(b)
     return {state:s,output:b.item?.key??null}
   },codecs)
 }
 return {dialogue,stage,consume:(db,cmd,codecs,key,status)=>advance(db,cmd,codecs,key,status,d=>{
   if(d.item.channel==='tutor'){
     const lesson=d.joint.state.active
     d.joint=Priority.closeLesson(d.joint)
     return lesson
   }
   const b=open(d.voice)
   const line=b.next(d.view)
   d.voice=json(b.save())
   return line
 })}
}
export function advance(db,cmd,codecs,key,status,read){
 return submit(db,{...cmd,kind:'dialogue',intent:JSON.stringify([key,status])},s=>{
   const d=s.dialogue
   const item=s.path5?s.path5.mail[0]:d?.mark===stamp(s)?d?.item:null
   check(item&&key===item.key,'EXPIRED')
   check(stages.includes(item.status)&&stages.indexOf(status)===stages.indexOf(item.status)+1,'ORDER')
   item.status=status
   const output=status!=='consumed'?null:s.path5?item.id:read(d)
   return {state:s,output}
 },codecs)
}
