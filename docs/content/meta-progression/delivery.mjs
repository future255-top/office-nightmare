import {check,unique} from './catalog.mjs'
import {slotOK,keys,clone} from './campaign.mjs'
import {commit} from './profile.mjs'
import {digest} from './transfer.mjs'

const eventKey=e=>e.type==='battle'?'battle/'+e.attempt:'event/'+e.key
const idPattern=/^[A-Za-z0-9_/-]{1,175}$/
function verifyEvent(e,row,slot){
 check(['battle','clear','difficulty','kitchen','document','ending','secret','guide'].includes(e.type))
 check(e.mode==='campaign'&&typeof e.key==='string'&&idPattern.test(e.key))
 if(!['secret','guide'].includes(e.type))check(e.slot===slot&&e.run===row.current.run)
}
function stamp(e){
 const data=clone(e)
 if(e.type==='battle')delete data.key
 return digest(JSON.stringify(data))
}
export function queue(row){
 const all=[]
 row.delivered.forEach((v,i)=>{
   keys(v,['id','seq','hash'])
   check(v.seq===i+1&&typeof v.id==='string'&&idPattern.test(v.id)&&/^[a-f0-9]{8}$/.test(v.hash))
   all.push(v.id)
 })
 row.pending.forEach((v,i)=>{
   keys(v,['seq','event'])
   check(v.seq===row.offset+i+1)
   all.push(eventKey(v.event))
 })
 return unique(all)
}
export function pending(root,slot){
 const row=root.slots[slot-1]
 let profile=root.profile
 for(const {event} of row.pending){
   verifyEvent(event,row,slot)
   profile=commit(profile,event).profile
 }
 return profile
}
export function enqueue(root,slot,events){
 check(slotOK(slot)&&Array.isArray(events))
 const row=root.slots[slot-1]
 for(const event of events){
   verifyEvent(event,row,slot)
   const id=eventKey(event)
   const done=row.delivered.find(x=>x.id===id)
   const queued=row.pending.find(x=>eventKey(x.event)===id)
   if(done||queued){
     check((done?.hash??stamp(queued.event))===stamp(event),'EVENT_CONFLICT')
     continue
   }
   row.pending.push({seq:row.offset+row.pending.length+1,event:clone(event)})
 }
 pending(root,slot) // reject invalid batches before publishing the save
}
export const delivery={queue,enqueue,pending}
export async function deliver(db,slot,run,seq){
 check(slotOK(slot)&&Number.isSafeInteger(seq)&&seq>=1)
 const root=await db.read(),row=root.slots[slot-1]
 check(row?.current.run===run,'WRONG_RUN')
 if(seq<=row.offset)return {duplicate:true,awards:[],rewards:[],scenes:[]}
 const item=row.pending[0]
 check(item&&item.seq===seq,'OUT_OF_ORDER')
 const {profile,...effects}=commit(root.profile,item.event)
 root.profile=profile
 row.delivered.push({seq,id:eventKey(item.event),hash:stamp(item.event)})
 row.offset=seq
 row.pending.shift()
 const revision=root.revision++
 await db.cas(revision,root)
 return effects
}
export async function drain(db,slot,run){
 const effects=[]
 for(;;){
   const row=(await db.read()).slots[slot-1]
   check(row?.current.run===run)
   if(!row.pending.length)return effects
   effects.push(await deliver(db,slot,run,row.pending[0].seq))
 }
}
