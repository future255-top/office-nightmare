import {check} from './catalog.mjs'
import {packetEvents} from './contracts.mjs'
import {delivery} from './delivery.mjs'
import {submit} from './autosave.mjs'
export function ks9(K){
 return {...delivery,
   kitchen:(raw,s)=>{
     const x=K.restore(raw)
     return x.id===s.run&&x.visit>0&&x.rescued.every((id,i)=>s.rescued[i]===id)&&
       (x.phase==='outside'||(x.difficulty===s.difficulty&&x.visit*3===s.chapter))
   },
   reopen:(raw,lost)=>{
     const x=K.restore(raw)
     return K.save(K.step(x,{type:'return',...K.previewReturn(x,lost),confirm:true}))
   },
   visit:raw=>K.restore(raw).visit}
}
const kindOf=type=>({enter:'enter',leave:'leave',difficulty:'difficulty',document:'document',
   branch:'equipment',team:'equipment',equip:'equipment'})[type]??'conversation'
export async function kitchenStep(db,cmd,action,K,extra={}){
 check(action.type!=='return','Použi potvrdenú obnovu')
 // K.step is pure. No events from an uncommitted command leave this transaction.
 return submit(db,{...cmd,kind:kindOf(action.type)},s=>{
   check(!s.battle)
   const prev=s.kitchen?K.restore(s.kitchen):K.create(s.run,s.difficulty)
   if(action.type==='enter'){
     check(action.win===s.chapter&&action.team.join()===s.team.join()&&action.rescued.join()===s.rescued.join())
   }
   const input=action.type==='enter'?{...action,updates:s.owned}:action
   let x=K.step(prev,input)
   // Preserve the actual active cards instead of resetting a changed deck on entry.
   if(action.type==='enter'){
     for(const h of x.present){
       check(s.equipped[h].every(k=>x.owned[k]))
     }
   }
   const packet={campaign:x.id,visit:x.visit,revision:x.history.length,expected:prev.history.length,events:x.events}
   if(prev.phase==='intro'&&x.phase==='room'){
     for(const hero of x.present){
       if(x.equipped[hero].join()!==s.equipped[hero].join())
         x=K.step(x,{type:'equip',hero,cards:s.equipped[hero]})
     }
   }
   s.kitchen=K.save(x)
   s.team=[...x.team]
   s.difficulty=x.difficulty
   s.owned=x.owned
   if(action.type==='equip')s.equipped[action.hero]=[...x.equipped[action.hero]]
   s.story.notes=[...x.notes]
   for(const [id,{hp,down,injured}] of Object.entries(x.health))s.health[id]={hp,down,injured}
   return {state:s,events:packetEvents(cmd.slot,packet,cmd.id),output:packet.events}
 },{...ks9(K),...extra})
}
