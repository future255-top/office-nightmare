import {session5} from './session5.mjs'
// Optional B07 binding. The host owns the durable receipt and checks that it is still current.
const nat=n=>Number.isSafeInteger(n)&&n>=0
const equal=(a,b)=>a&&b&&JSON.stringify(a)===JSON.stringify(b)
function key(cfg,slot,h){
 if(!h||!nat(h.revision)||!nat(h.offset)||h.offset<cfg.base||
    h.campaignId!==cfg.campaignId||h.slot!==slot||h.battleId!==cfg.battleId||
    h.attempt!==cfg.engineAttempt||typeof h.eventId!=='string'||!h.eventId.trim())return null
 const {campaignId,battleId,attempt,revision,eventId,offset}=h
 return {slot,campaignId,battleId,attempt,revision,eventId,offset}
}
export function channel6(cfg,{profile,slot,prior,heard,saved,current}={}){
 try{
  if(cfg.stage!==7||!nat(slot)||!slot)return null
  let anchor=key(cfg,slot,current)
  if(saved!==undefined||current!==undefined){
   if(!anchor||saved?.v!==1||!equal(anchor,saved.anchor)||!saved.session||
      saved.session.view?.seq!==anchor.offset-cfg.base+1)return null
  }
  const g=session5(cfg,{profile,prior,heard,saved:saved?.session,revision:JSON.stringify(anchor)})
  if(!g)return null
  const matches=h=>!!equal(anchor,key(cfg,slot,h))
  function accept(r,h,blocked=false){
   const next=key(cfg,slot,h)
   if(!next||r?.offset!==next.offset||anchor&&(next.revision<=anchor.revision||
      next.eventId===anchor.eventId||next.offset!==anchor.offset+1))return null
   const response=g.accept(r,blocked)
   if(response)anchor=next
   return response
  }
  function offer(h,view){
   if(!matches(h))return null
   const item=g.offer(view)
   if(!item)return null
   return {line:item.line,token:JSON.stringify([anchor,item.token])}
  }
  function ack(h,token,view){
   if(!matches(h))return false
   try{
    const [bound,id]=JSON.parse(token)
    return !!equal(anchor,bound)&&g.ack(id,view)
   }catch{return false}
  }
  function save(h){
   if(!matches(h))return null
   const session=g.save(JSON.stringify(anchor))
   return session?{v:1,anchor:{...anchor},session}:null
  }
  return {accept,offer,ack,save,skip:g.skip,status:g.status,heard:g.heard,memory:g.memory,setMuted:g.setMuted}
 }catch{return null}
}
