import {check,difficulties,count,unique} from './catalog.mjs'
import {versions} from './contracts.mjs'
import {samePath,keys,validateState,slotOK,clone} from './campaign.mjs'
import {commit,exportProfile,reconcile} from './profile.mjs'
import {receipt} from './autosave.mjs'
export const limitBytes=8*1024*1024
export function digest(s){
 let h=2166136261
 for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0
 return h.toString(16).padStart(8,'0')
}
function bounded(s){
 check(typeof s==='string'&&s.length<=limitBytes&&new TextEncoder().encode(s).length<=limitBytes,'SIZE')
 return s
}
export function parse(text){
 const v=JSON.parse(bounded(text))
 let budget=500000
 function visit(x,d){
   check(--budget>=0&&d<=64,'DEPTH')
   if(typeof x==='number')check(Number.isFinite(x)&&Math.abs(x)<=Number.MAX_SAFE_INTEGER)
   if(x&&typeof x==='object'){
     for(const k of Object.keys(x)){
       check(!['__proto__','constructor','prototype'].includes(k))
       visit(x[k],d+1)
     }
   }
 }
 visit(v,0)
 return v
}
const scopes=['slot','campaigns','profile','full']
export function pack(root,scope='full',slot){
 check(scopes.includes(scope))
 const data={version:1,scope,revision:root.revision,rows:[],profile:null,archive:null}
 if(scope==='slot')check(slotOK(slot)&&root.slots[slot-1])
 if(scope!=='profile')root.slots.forEach((value,i)=>{
   if(scope==='slot'&&slot!==i+1)return
   const run=value&&root.profile.runs.find(r=>r.id===value.current.run)
   data.rows.push({slot:i+1,value,stage:run?.stage??null})
 })
 if(scope==='profile'||scope==='full')data.profile=exportProfile(root.profile)
 if(scope==='full')data.archive=root.archive
 return bounded(JSON.stringify({data,check:digest(JSON.stringify(data))}))
}
function validateSlot(row,codecs,slot){
 keys(row,['current','previous','opening','kitchen','receipts','pending','delivered','offset','updated'])
 const s=validateState(row.current,codecs)
 if(s.path5)check(codecs.replay5?.(s,row.receipts,slot,row)===true,'REPLAY5')
 if(s.path4)check(codecs.replay4?.(s,row.receipts,slot,row)===true,'REPLAY')
 for(const x of [row.previous,row.opening,row.kitchen])if(x!==null){
   check(validateState(x,codecs).run===s.run&&x.route.join()===s.route.join()&&x.playedMs<=s.playedMs)
   if(x.path5)check(codecs.replay5?.(x,row.receipts)===true,'REPLAY5')
   if(x.path4)check(codecs.replay4?.(x,row.receipts)===true,'REPLAY')
 }
 if(row.opening)check(row.opening.battle&&row.opening.battle.id===s.battle?.id)
 if(row.kitchen)check(row.kitchen.kitchen&&!row.kitchen.battle)
 check(count(row.updated)&&count(row.offset)&&Array.isArray(row.pending)&&Array.isArray(row.delivered))
 check(Array.isArray(row.receipts)&&unique(row.receipts.map(x=>receipt(x).id)))
 for(const r of row.receipts)keys(r,r.intent===undefined?['id','kind','claim']:['id','kind','claim','intent'])
 const claims=row.receipts.filter(r=>r.claim).map(r=>r.claim)
 check(unique(claims)&&JSON.stringify(claims)===JSON.stringify(s.claims))
 for(const x of [row.opening,row.previous,row.kitchen])if(x)check(x.claims.every(id=>claims.includes(id)))
 check(row.offset===row.delivered.length)
 if(row.pending.length||row.offset)check(codecs.queue?.(row)===true,'QUEUE')
}
export function validateRoot(root,codecs={}){
 keys(root,['revision','format','slots','profile','archive'])
 check(root.format===versions.campaign&&count(root.revision)&&Array.isArray(root.slots)&&root.slots.length===3)
 check(root.slots.filter(r=>r?.current.clock5).length<=1,'CLOCK_CONFLICT')
 check(root.archive===null||codecs.archive?.(root.archive,root.profile)===true)
 for(const [i,row] of root.slots.entries())if(row!==null){
   validateSlot(row,codecs,i+1)
   check(row.current.run===root.profile.slots[i])
   const projected=row.pending.length?codecs.pending?.(root,i+1):root.profile
   const run=projected?.runs.find(r=>r.id===row.current.run)
   check(run&&row.current.chapter<=run.stage+1&&row.current.rescued.length<=run.stage)
   check(run.difficulty===row.current.difficulty&&difficulties[run.lowest]===row.current.lowest)

 }
 return root
}
export function unpack(current,text,codecs={}){
 const envelope=parse(text)
 keys(envelope,['data','check'])
 const {data:d}=envelope
 keys(d,['version','scope','revision','rows','profile','archive'])
 check(d.version===1&&scopes.includes(d.scope)&&count(d.revision)&&digest(JSON.stringify(d))===envelope.check,'CHECKSUM')
 const n=d.scope==='slot'?1:d.scope==='profile'?0:3
 check(Array.isArray(d.rows)&&d.rows.length===n&&unique(d.rows.map(x=>x.slot)))
 const next=clone(current)
 if(['profile','full'].includes(d.scope)){
   parse(d.profile)
   next.profile=reconcile(current.profile,d.profile)
 }else check(d.profile===null)
 if(d.scope==='full'){
   if(current.archive!==null)check(JSON.stringify(current.archive)===JSON.stringify(d.archive),'ARCHIVE_CONFLICT')
   next.archive=d.archive
 }
 else check(d.archive===null)
 for(const item of d.rows){
   keys(item,['slot','value','stage'])
   const {slot,value,stage}=item
   check(slotOK(slot))
   const old=current.slots[slot-1]
   if(value===null){check(n===3&&!old&&stage===null);continue}
   validateSlot(value,codecs,slot)
   const s=value.current
   check(count(stage)&&stage<=15&&(s.chapter<=stage+1||value.pending.length))
   if(old){
     if(old.current.path5){
       const prior=old.current.path5,next=s.path5
       check(next&&JSON.stringify(prior.origin)===JSON.stringify(next.origin)&&
         JSON.stringify(prior.log)===JSON.stringify(next.log.slice(0,prior.log.length)),'OLDER_PATH')
     }
     if(old.current.path4&&s.path5){
       const before=old.current.path4,origin=s.path5.origin
       check(JSON.stringify(before.start)===JSON.stringify(origin.start)&&
         JSON.stringify(before.log)===JSON.stringify(origin.log.slice(0,before.log.length)),'OLDER_PATH')
     }else if(old.current.path4){
       check(s.path4&&JSON.stringify(old.current.path4.start)===JSON.stringify(s.path4.start),'START_CONFLICT')
       check(!!s.study===!!old.current.study,'STUDY_CONFLICT')
     }
     check(old.current.run===s.run&&old.receipts.every((r,i)=>JSON.stringify(r)===JSON.stringify(value.receipts[i])),'DIVERGED')
     check(old.offset<=value.offset&&old.delivered.every((r,i)=>JSON.stringify(r)===JSON.stringify(value.delivered[i])))
     for(const msg of old.pending){
       if(msg.seq<=value.offset){
         const proof=value.delivered[msg.seq-1]
         const event=clone(msg.event)
         const id=event.type==='battle'?'battle/'+event.attempt:'event/'+event.key
         if(event.type==='battle')delete event.key
         check(proof.id===id&&proof.hash===digest(JSON.stringify(event)),'LOST_EVENT')
       }else check(JSON.stringify(msg)===JSON.stringify(value.pending[msg.seq-value.offset-1]),'LOST_EVENT')
     }
     if(old.receipts.length===value.receipts.length){
       for(const field of ['current','opening','previous','kitchen','updated'])
         check(samePath(old[field],value[field]),'CONFLICT')
       check(old.offset+old.pending.length===value.offset+value.pending.length,'QUEUE_CONFLICT')
     }
     check(s.playedMs>=old.current.playedMs,'CLOCK_ROLLBACK')
   }
   next.slots[slot-1]=value
   if(d.scope==='full')check(next.profile.runs.find(r=>r.id===s.run)?.stage===stage,'STAGE')
   if(d.scope!=='full'){
     check(!value.pending.length,'DRAIN_FIRST')
     const run=next.profile.runs.find(r=>r.id===s.run)
     if(run)check(run.stage<=stage&&run.lowest>=difficulties.indexOf(s.lowest),'OLDER_CAMPAIGN')
     if(!run||run.stage!==stage||run.difficulty!==s.difficulty||difficulties[run.lowest]!==s.lowest){
       next.profile=commit(next.profile,{type:'attach',mode:'campaign',slot,run:s.run,stage,
         key:'attach/'+slot+'/'+current.revision+'/'+envelope.check,difficulty:s.difficulty,lowest:s.lowest}).profile
     }
   }
 }
 return validateRoot(next,codecs)
}
export async function importInto(db,expected,text,codecs={}){
 const current=await db.read()
 check(current.revision===expected,'STALE')
 const next=unpack(current,text,codecs)
 next.revision=expected+1
 await db.cas(expected,next)
 return next
}
