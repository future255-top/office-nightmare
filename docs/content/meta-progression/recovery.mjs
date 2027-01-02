import {check} from './catalog.mjs'
import {readSlot,clone,validateState} from './campaign.mjs'
import {lower,checkpoint,duplicate} from './autosave.mjs'
import {commit} from './profile.mjs'
const diff=(a,b)=>a.filter(x=>!b.includes(x))
export function preview(root,slot,target='kitchen',codecs={}){
 const row=readSlot(root,slot)
 check(!row.current.path5,'PATH_RETURN_ONLY')
 check(['opening','kitchen','previous'].includes(target)&&row[target]&&!row.pending.length,'MISSING_OR_PENDING')
 const s=row.current,t=validateState(row[target],codecs)
 check(t.run===s.run)
 if(s.path4){
   const path=x=>x.battle?.payload??x.path4?.idle
   const old=path(t),current=path(s)
   check(old&&old.claims.length===current.claims.length&&old.rescued.length===current.rescued.length&&
     old.run.attempt===current.run.attempt&&old.run.exchange===current.run.exchange&&
     !!old.inbox===!!current.inbox&&current.discoveries.every(id=>old.discoveries.includes(id)),'OLDER_DECISION')
   // Never rewind displayed lines, tutorial or previously discovered effects.
   if(s.study)check(JSON.stringify(t.study)===JSON.stringify(s.study),'OLDER_STUDY')
 }
 const changed=Object.keys(s.owned).filter(k=>JSON.stringify(s.owned[k])!==JSON.stringify(t.owned[k]))
 const lost={from:s.chapter,to:t.chapter,battle:s.battle?.id??null,phase:s.story.phase,
   targetPhase:t.story.phase,rescues:diff(s.rescued,t.rescued),cards:changed,
   claims:diff(s.claims,t.claims),seen:diff(s.story.seen,t.story.seen),
   team:[s.team,t.team],difficulty:[s.difficulty,t.difficulty],elapsedMs:s.playedMs-t.playedMs,
   changedHealth:Object.keys(s.health).filter(k=>JSON.stringify(s.health[k])!==JSON.stringify(t.health[k]))}
 return {slot,run:s.run,target,expected:root.revision,lost}
}
export async function restorePoint(db,plan,{confirm,id,time},codecs={}){
 check(confirm===true,'CONFIRM')
 const root=await db.read(),slot=root.slots[plan.slot-1]
 const cmd={id,time,kind:'restore'}
 check(slot?.current.run===plan.run)
 if(duplicate(slot,cmd))return {revision:root.revision,duplicate:true}
 check(JSON.stringify(preview(root,plan.slot,plan.target,codecs))===JSON.stringify(plan),'STALE')
 const old=slot.current,s=clone(slot[plan.target])
 s.lowest=lower(old.lowest,s.difficulty)
 s.playedMs=old.playedMs
 delete s.clock5
 if(old.clock5)s.clock5=clone(old.clock5)
 // Claims are permanent entitlements. Restoring equipment does not mint another claim.
 s.claims=[...old.claims]
 if(plan.target==='kitchen'){
   check(typeof codecs.reopen==='function')
   s.kitchen=codecs.reopen(s.kitchen,JSON.stringify(plan.lost))
   slot.opening=null
 }
 if(s.difficulty!==old.difficulty){
   const at=codecs.visit?.(s.kitchen)*3
   root.profile=commit(root.profile,{key:'rewind/'+id,type:'difficulty',mode:'campaign',
     run:s.run,slot:plan.slot,at,difficulty:s.difficulty}).profile
 }
 checkpoint(slot,cmd,s,codecs)
 // No forward jump to a later chapter via the previous-state fallback.
 slot.previous=clone(s)
 if(s.battle&&slot.opening?.battle?.id!==s.battle.id)slot.opening=null
 if(slot.kitchen?.chapter>s.chapter)slot.kitchen=null
 root.revision++
 await db.cas(plan.expected,root)
 return {revision:root.revision,duplicate:false}
}
