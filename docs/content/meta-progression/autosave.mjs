import {check,count,difficulties} from './catalog.mjs'
import {credit} from './clock5.mjs'
import {token} from './contracts.mjs'
import {validateState,slotOK,clone} from './campaign.mjs'
export const kinds=['open','card','ulti','target','confirm','turn','reward','rescue','conversation',
 'difficulty','enter','leave','scene','result','dialogue','equipment','document','retry','restore']
export const lower=(a,b)=>difficulties[Math.min(difficulties.indexOf(a),difficulties.indexOf(b))]
export const draft=(current,selection)=>({current:clone(current),selection:clone(selection),confirmed:false})
export function receipt(cmd){
 const {id,kind,claim=null}=cmd
 check(token(id)&&kinds.includes(kind)&&((kind==='reward')?token(claim):claim===null))
 if(cmd.intent===undefined)return {id,kind,claim}
 check(typeof cmd.intent==='string'&&cmd.intent.length<=1024)
 return {id,kind,claim,intent:cmd.intent}
}
export function duplicate(slot,cmd){
 const r=receipt(cmd),old=slot.receipts.find(x=>x.id===r.id)
 if(old)check(old.kind===r.kind&&old.claim===r.claim&&old.intent===r.intent,'CONFLICT')
 return !!old
}
export function checkpoint(slot,cmd,state,codecs){
 const previous=slot.current
 check(state.run===previous.run&&state.route.join()===previous.route.join())
 check(count(cmd.time)&&state.playedMs>=previous.playedMs)
 state.lowest=lower(previous.lowest,state.difficulty)
 if(state.difficulty!==previous.difficulty)check(['difficulty','restore'].includes(cmd.kind))
 const r=receipt(cmd)
 check(previous.claims.every(x=>state.claims.includes(x))&&state.claims.length===previous.claims.length)
 if(r.claim){
   check(!state.claims.includes(r.claim),'CLAIMED')
   state.claims.push(r.claim)
 }
 validateState(state,codecs)
 slot.previous=previous
 slot.current=state
 slot.updated=cmd.time
 slot.receipts.push(r)
 if(['open','retry'].includes(r.kind)){
   check(state.battle)
   slot.opening=clone(state)
 }else if(!state.battle)slot.opening=null
 if(state.path4)codecs.safe4?.(slot,previous,state,r)
 if(r.kind==='leave'){
   check(state.kitchen!==null&&!state.battle)
   slot.kitchen=clone(state)
 }
}
// A transition is pure. UI, sound and callbacks only consume a resolved result.
export async function submit(store,cmd,transition,codecs={}){
 const root=await store.read()
 check(slotOK(cmd.slot)&&token(cmd.run)&&cmd.confirmed===true)
 const slot=root.slots[cmd.slot-1]
 check(slot?.current.run===cmd.run)
 if(duplicate(slot,cmd))return {revision:root.revision,duplicate:true}
 check(cmd.expected===root.revision,'STALE')
 const result=transition(clone(slot.current))
 check(result&&result.state&&!result.then)
 const staged=clone(result.state)
 credit(root,cmd,staged)
 checkpoint(slot,cmd,staged,codecs)
 if(result.events?.length){
   check(typeof codecs.enqueue==='function')
   codecs.enqueue(root,cmd.slot,result.events)
 }
 root.revision++
 await store.cas(cmd.expected,root)
 return {revision:root.revision,duplicate:false,output:result.output}
}
