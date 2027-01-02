// The only durable writer is the root CAS. Path sees private scratch keys.
import {check,count,cards} from './catalog.mjs'
import {bossAt,clone,fresh,slotOK,keys,validateState} from './campaign.mjs'
import {credit} from './clock5.mjs'
import {checkpoint} from './autosave.mjs'
import {checkFirstClear,opening4,pathOf,samePath} from './opening4.mjs'
import {digest} from './transfer.mjs'
export const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export const current=s=>s.path5?.path??pathOf(s)
export function scratch(P,p){
 const data=new Map([[P.checkpoint,JSON.stringify(p)]])
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
}
export function ready(P,p){
 check(same(P.readSave(scratch(P,p)),p),'PATH_RESTORE')
 return p
}
const allowed={commitInbox:1,commitKitchen:1,confirmDashboard:0,commitDashboard:1,
 commitDashboardReward:1,confirmQuery:2,commitQuery:1,commitQueryReward:1,confirmSas:2,commitSas:1,
 confirmMeeting:0,commitMeeting:1,commitMeetingReward:1,
 confirmFirewall:2,commitFirewall:1,commitFirewallReward:1,confirmAuditor:2,commitAuditor:1}
export function decision(P,p,action){
 const [op,...args]=action
 check(Object.hasOwn(allowed,op)&&args.length===allowed[op],'COMMAND')
 check(typeof P[op]==='function','UNSUPPORTED')
 const db=scratch(P,p)
 const next=P[op](db,p,...args)
 check(next&&same(JSON.parse(db.getItem(P.checkpoint)),next),'PATH_REJECTED')
 return JSON.parse(db.getItem(P.checkpoint))
}
const encounters=['Inbox','Dashboard','Query','Sas','Meeting','Firewall','Auditor']
export function frame(P,p){
 const name=encounters.find(n=>p.phase.startsWith(n.toLowerCase()))
 return name&&!p.phase.endsWith('Done')?P['current'+name](p):null
}
const ids=new Map(cards.map(c=>[c.key,c.id]))
const release=n=>n>=8?'B1114e':n===7?'B1112c':'B1111a'
function cleared(p){
 if(p.phase==='auditorDone')return 9
 if(p.phase==='prize8'||p.phase==='firewallDone'||p.phase.startsWith('auditor'))return 8
 return p.rescued.length
}
export function projection({P,Progress,Opening,Room,Dashboard,Query,Sas,Firewall,Auditor},p){
 const room=P.kitchenState(p),f=frame(P,p)
 const chapter=cleared(p)+Number(!!f)
 const boss=encounters[chapter-3]
 const win=!f&&!room?P[boss.toLowerCase()+'Victory'](p):null
 const gear=f?.choice??room??win
 const team=gear.team
 const book=room?.book??win?.book??(chapter===3?Opening.openingProgress(p).book:
   chapter===4?Room.readRoom(Dashboard.beforeDashboard(p)).book:
   chapter===5?P.dashboardVictory(Query.beforeQuery(p)).book:chapter===6?P.queryVictory(Sas.beforeSas(p)).book:
   chapter===8&&Firewall?P.meetingVictory(Firewall.beforeFirewall(p)).book:
   chapter===9&&Auditor?P.firewallVictory(Auditor.beforeAuditor(p)).book:null)
 const health=fresh('projection',p.difficulty,p.route.map(h=>h.toLowerCase())).health,owned={},equipped={}
 const name=bossAt(chapter)
 for(const [i,id] of Opening.poolIds(p).entries()){
   const t=f?.battle.heroes.team.find(h=>h.id===id)
   const hp=t?.hp??p.pool[i].hp
   health[id]={hp,down:!hp||!!win?.down?.includes(id),injured:id==="hex"&&gear.recovered?false:p.pool[i].wound}
   equipped[id]=[]
   // A temporary tier is visible only in the live frame. Keep permanent ownership intact.
   const inv=book?Progress.inventory(book,id,gear.inactive):P[boss.toLowerCase()+'Inventory'](p,id)
   for(const {key,active,temporary,...value} of inv){
     if(temporary)value.tier='I'
     const cid=ids.get(key)
     check(cid,'CARD')
     owned[cid]=value
     if(active)equipped[id].push(cid)
   }
 }
 const battle=f?{engine:release(chapter),boss:name,id:name+'-'+f.attempt,rng:f.battle.rng,payload:{phase:p.phase}}:null
 return {chapter,team,health,owned,equipped,battle,difficulty:p.difficulty,lowest:p.lowest,
   route:p.route.map(v=>v.toLowerCase()),rescued:p.rescued.map(v=>v.toLowerCase())}
}
const claimStages=[1,2,4,5,7,8]
export function ledger5(deps,extra={}){
 const {P}=deps,legacy=opening4(deps,extra)
 // Never cache by digest. Only byte-identical histories may skip repeated replay.
 const verified=new Map()
 function replay5(s,receipts,slot,row){
   const {origin,log,path}=s.path5
   keys(origin,['start','log'])
   keys(origin.start,['difficulty','first','seed','previous'])
   if(origin.start.previous!==null)keys(origin.start.previous,['campaignNo','discoveries'])
   check(Array.isArray(origin.log)&&origin.log.length<=4096&&log.length&&Array.isArray(receipts))
   // Reject truncated, substituted and trailing actions before costly replay.
   // A matching tail never substitutes for the complete check below.
   const last=receipts.findLast(r=>r.kind!=='dialogue')
   check(last&&last.id===log.at(-1).id&&last.intent===JSON.stringify(log.at(-1).action),'MISSING_TAIL')
   // The saved path must still match a verified replay, even on a cache hit.
   const key=JSON.stringify([origin,log,receipts,s.claims])
   if(!verified.has(key)){
     let p=legacy.begin(origin.start),firstTeam
     for(const a of origin.log){
       p=legacy.transition(p,a).next
       if(!firstTeam&&p.rescued.length)firstTeam=legacy.project(p).team
     }
     check(p.phase==='inboxOpening','ORIGIN')
     const awards=origin.log.filter(a=>a.type==='reward')
     const evidence=receipts.filter(r=>r.kind==='reward')
     check(awards.length===2&&awards.every((a,i)=>evidence[i]?.intent===JSON.stringify(a)&&evidence[i].claim==='stage'+a.stage),'ORIGIN_CLAIMS')
     const paid=['stage1','stage2']
     let at=receipts.findIndex((r,i)=>i>receipts.indexOf(evidence[1])&&r.intent===JSON.stringify(origin.log.at(-1)))
     check(at>=0,'MISSING_ORIGIN')
     for(const entry of log){
       keys(entry,['id','action'])
       const {id,action}=entry
       while(++at<receipts.length&&receipts[at].id!==id)check(receipts[at].kind==='dialogue','MISSING_MOVE')
       const r=receipts[at]
       check(r&&r.intent===JSON.stringify(action),'LOST_RECEIPT')
       let q
       if(same(action,['kitchenReturn'])){
         const db=scratch(P,p)
         q=P.confirmKitchenReturn(db,P.previewKitchenReturn(db),true)
         check(q,'RETURN_REPLAY')
       }else q=decision(P,p,action)
       const claim='stage'+claimStages[q.claims.length-1]
       const earns=q.claims.length>p.claims.length&&!paid.includes(claim)
       check(r.claim===(earns?claim:null)&&r.kind===(earns?'reward':q.difficulty!==p.difficulty?'difficulty':'confirm'),'ENTITLEMENT')
       if(earns)paid.push(claim)
       p=q
     }
     check(receipts.slice(at+1).every(r=>r.kind==='dialogue'),'MISSING_TAIL')
     check(samePath(JSON.parse(JSON.stringify(p)),path)&&same(paid,s.claims),'HISTORY')
     if(verified.size>=4)verified.delete(verified.keys().next().value)
     verified.set(key,{path:JSON.parse(JSON.stringify(p)),firstTeam})
   }
   const accepted=verified.get(key)
   check(samePath(accepted.path,path),'HISTORY')
   // Bind a partial archive to the original owner even without its profile.
   // Always check this outside the replay cache. Slot and run are external to Path.
   checkFirstClear(row,slot,s,accepted.firstTeam,origin.start.difficulty)
   restore(s)
   return true
 }
 const codecs={...legacy.codecs,replay5,
   battle:(b,s)=>s.path5?b.engine===release(s.chapter):legacy.codecs.battle(b,s),
   path5:s=>{
     const x=s.path5
     keys(x,['v','path','origin','log','check','legacy','mail'])
     check(x.v===1&&Array.isArray(x.log)&&x.log.length<=4096&&x.check===digest(JSON.stringify(x.path)),'PATH_DATA')
     check(Array.isArray(x.mail)&&x.mail.length<=1)
     for(const m of x.mail){
       keys(m,['id','status','key'])
       check(typeof m.id==='string'&&m.id.length<=160&&m.key===s.run+'/'+x.log.at(-1)?.id&&
          ['queued','delivered','acknowledged','consumed'].includes(m.status),'MAIL')
     }
     return true
   }}
 // A single trusted revision can be displayed and previewed repeatedly.
 // Never reuse imports by revision, hash, mutable reference or run alone.
 let prior=null
 function restore(s,revision){
   validateState(s,codecs)
   if(!s.path5)return ready(P,pathOf(s))
   const p=current(s)
   const reusable=extra.reuse!==false&&Number.isSafeInteger(revision)&&revision>=0
   const raw=reusable?JSON.stringify(p):null
   let fields
   if(reusable&&prior&&prior.run===s.run&&prior.revision===revision&&
      prior.raw===raw&&samePath(prior.snapshot,p)){
     fields=prior.fields
   }else{
     ready(P,p)
     fields=projection(deps,p)
     if(reusable)prior={run:s.run,revision,raw,snapshot:clone(p),fields:clone(fields)}
   }
   for(const k of Object.keys(fields))check(samePath(s[k],fields[k]),'PROJECTION')
   return p
 }
 const previews=new WeakMap()
 async function preview(db,slot){
   check(slotOK(slot))
   const root=await db.read(),s=root.slots[slot-1]?.current
   if(!s?.path5)return null
   const p=restore(s,root.revision),store=scratch(P,p)
   const plan=P.previewKitchenReturn(store)
   if(!plan)return null
   const ticket={slot,run:s.run,expected:root.revision,plan}
   previews.set(ticket,{store,db,original:JSON.stringify(ticket),snapshot:JSON.stringify(p)})
   return ticket
 }
 async function confirm(db,cmd,ticket,confirmed){
   const proof=previews.get(ticket)
   check(proof&&proof.db===db&&proof.original===JSON.stringify(ticket),'INVALID_PREVIEW')
   previews.delete(ticket)
   check(cmd.slot===ticket.slot&&cmd.expected===ticket.expected&&cmd.run===ticket.run,'FOREIGN_PREVIEW')
   if(confirmed===false){
     P.confirmKitchenReturn(proof.store,ticket.plan,false)
     return {cancelled:true}
   }
   check(confirmed===true,'CONFIRM')
   return write(db,cmd,['kitchenReturn'],{...proof,plan:ticket.plan})
 }
 const step=(db,cmd,action)=>write(db,cmd,action,null)
 async function write(db,cmd,action,proof){
   cmd=clone(cmd)
   action=clone(action)
   const root=await db.read()
   check(slotOK(cmd.slot)&&cmd.confirmed===true&&count(cmd.time),'CONFIRM')
   const row=root.slots[cmd.slot-1]
   check(row?.current.run===cmd.run,'WRONG_RUN')
   // The label may be localised. Let Path validate the offered identity.
   if(['commitMeetingReward','commitFirewallReward'].includes(action[0])&&action.length===2&&action[1]&&Object.hasOwn(action[1],'text')){
     const {text,...identity}=action[1]
     check(typeof text==='string','LABEL')
     action[1]=identity
   }
   const intent=JSON.stringify(action)
   const prior=row.receipts.find(r=>r.id===cmd.id)
   if(prior){
     check(prior.intent===intent,'CONFLICT')
     return {duplicate:true,revision:root.revision}
   }
   check(root.revision===cmd.expected,'STALE')
   const s=clone(validateState(row.current,codecs)),p=current(s)
   if(!s.path5){
     check(s.path4&&p.phase==='inboxOpening','NOT_INBOX')
     const {start,log}=s.path4
     s.path5={v:1,path:p,origin:{start,log},log:[],check:'',legacy:s.study??null,mail:[]}
     delete s.path4
     delete s.study
   }
   const x=s.path5
   credit(root,cmd,s)
   if(proof)check(JSON.stringify(p)===proof.snapshot,'STALE')
   const next=proof?P.confirmKitchenReturn(proof.store,proof.plan,true):decision(P,p,action)
   check(next,'PATH_REJECTED')
   const q=JSON.parse(JSON.stringify(next))
   const fields=projection(deps,q)

   Object.assign(s,fields)
   if(extra.stage)s.dialogue=extra.stage(s,clone(p),clone(q),action,cmd)
   x.path=q
   x.check=digest(JSON.stringify(q))
   x.log.push({id:cmd.id,action})
   // A notice is bound to this exact decision only. No guessed BD or KS IDs.
   const cue=proof?null:extra.notice?.(clone(q))
   x.mail=cue?[{id:cue,status:'queued',key:s.run+'/'+cmd.id}]:[]
   const stage=cleared(q),events=[]
   const event={run:s.run,slot:cmd.slot,mode:'campaign'}
   const has=key=>row.delivered.some(d=>d.id==='event/'+key)||row.pending.some(d=>d.event.key===key)
   if(stage>cleared(p)){
     const key=s.run+'/clear/'+stage
     if(!has(key))events.push({...event,key,type:'clear',first:s.route[0],stage,
       boss:bossAt(stage),team:s.team,difficulty:q.difficulty})
   }
   if(q.difficulty!==p.difficulty)events.push({...event,type:'difficulty',key:s.run+'/difficulty/'+cmd.id,at:stage,difficulty:q.difficulty})
   if(action[0]==='commitKitchen'&&action[1][0]==='enter'){
     const key=s.run+'/kitchen/'+stage
     if(!has(key))events.push({...event,key,type:'kitchen',visit:P.kitchenState(q).visit})
   }
   const claim='stage'+claimStages[q.claims.length-1]
   const award=q.claims.length>p.claims.length&&!s.claims.includes(claim)
   const kind=award?'reward':q.difficulty!==p.difficulty?'difficulty':'confirm'
   checkpoint(row,{id:cmd.id,time:cmd.time,intent,kind,claim:award?claim:null},s,codecs)
   row.previous=null
   row.opening=null
   row.kitchen=null
   if(events.length)codecs.enqueue(root,cmd.slot,events)
   const revision=root.revision++
   await db.cas(revision,root)
   return {revision:root.revision,duplicate:false,phase:q.phase,award:award?claim:null}
 }
 return {step,codecs,restore,preview,confirm}
}
