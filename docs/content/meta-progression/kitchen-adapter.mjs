import {check} from './catalog.mjs'
// Feed a committed C2 outbox plus its visit and campaign slot. Other events stay in C2.
export function kitchenEvents(slot,visit,{campaign,events}){
 check([1,2,3].includes(slot)&&[1,2,3,4].includes(visit)&&Array.isArray(events))
 const out=[]
 for(const e of events){
   if(!['recover','document'].includes(e.type))continue
   const common={slot,run:campaign,visit,mode:'campaign',key:e.key}
   if(e.type==='recover'){
     check(e.key===[campaign,visit,'recover',visit*3].join('/'))
     out.push({...common,type:'kitchen'})
   }else{
     check(e.key===[campaign,visit,'document',e.doc].join('/')&&e.visit===visit&&
       e.source==='kitchen'&&e.mode==='campaign')
     out.push({...common,type:'document',source:e.source,object:e.object,doc:e.doc})
   }
 }
 return out
}
