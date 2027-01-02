// Optional KS facade. The host owns the transaction, slot revision and encounter state.
import {settle7} from './join7.mjs'
import {view7,result7,project7} from './flow7.mjs'
import {hexBrief} from './hex7.mjs'
import {take7} from './source7.mjs'
import {retry7} from './result7.mjs'
import {stage7} from './events7.mjs'
import {nextText,terminal} from './journal5.mjs'
import {token7,acknowledge7,reopen7,seal7} from './restore7.mjs'
export function legacy7(Flow){
 return {...Flow,project(api,last,x,flags){
  const next=Flow.project(api,last,x,flags)
  if(next===last||!['free7','meetingDone'].includes(x?.p?.phase))return next
  return settle7(api.path,x.p,next)?.book??next
 }}
}
export function attach7(api,cards,{enabled=false}={}){
 if(!enabled)return null
 const P=api.path
 function aligned(s,p){
  return !!s&&s.phase===p.phase&&s.campaign===p.campaignNo&&
   JSON.stringify(s.rescued)===JSON.stringify(p.rescued.map(id=>id.toLowerCase()))
 }
 // Explicit, on-demand history. Never use a remembered choice as current equipment.
 function overview(s,p,hero){
  if(!aligned(s,p)||!['meetingDone','room2'].includes(p.phase)&&!stage7(p.phase)||!P.ready(p))return null
  const i=api.rewards.poolIds(p).indexOf(hero)
  if(i<0)return null
  const prior=p.secondKitchen.events.filter(a=>a[0]==='return').map(a=>a.slice(1).flatMap((t,j)=>
   t?.choice?[{stage:j+7,choice:structuredClone(t.choice)}]:[]))
  const temporary=stage7(p.phase)===9?P.auditorInventory(p,hero).find(c=>c.temporary)?.key??null:null
  return {hero,equipped:P.equipment(p,i),temporary,activeClaims:p.claims.length,prior,
   discoveries:p.discoveries.slice(),learned:Object.keys(s.pages7??{})}
 }
 function inspect(s,p,flags={},team,changes={}){
  if(!aligned(s,p))return {owner:'quiet'}
  if(p.phase==='meetingDone'){
   const settled=settle7(P,p,s)
   if(!settled)return {owner:'quiet'}
   const v=view7(settled.book,flags)
   if(v.owner!=='quiet'||flags.paused)return v
   return settled.notice?{owner:'notice',text:settled.notice}:{owner:'quiet'}
  }
  if(!stage7(p.phase))return {owner:'quiet'}
  const v=view7(s,flags)
  if(flags.paused||v.owner!=='quiet'||nextText(s)?.kind==='story')return v
  const result=result7(s,P,p,cards)
  if(p.phase==='firewallDone'&&terminal(s,'12.1b'))
   return {...v,result,preview:hexBrief(P,p,cards,team,changes)}
  if(p.phase==='auditorDone')return {...v,result}
  if(p.phase==='prize8')return {...v,result,offers:P.firewallRewards(p)}
  return {...v,result,retry:retry7(P,p,team,changes)}
 }
 return Object.freeze({inspect,overview,token:token7,answer:acknowledge7,seal:seal7,
  reopen:(box,h,p)=>reopen7(box,h,P,p),
  receive:(db,before,perform)=>take7(api,db,before,perform),
  project:(s,receipt,seq,flags)=>receipt?project7(api,s,{...receipt,seq},flags):s})
}
