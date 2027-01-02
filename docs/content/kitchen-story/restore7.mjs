import {packet} from './meeting6.mjs'
import {resume,answer,nextText} from './journal5.mjs'
import {view7} from './flow7.mjs'
const digest=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',
 new TextEncoder().encode(JSON.stringify(data)))),n=>n.toString(16).padStart(2,'0')).join('')
function fits(s,p,h){
 return s.run===h.run&&s.seq===h.seq&&s.campaign===p.campaignNo&&s.phase===p.phase&&
  JSON.stringify(s.rescued)===JSON.stringify(p.rescued.map(x=>x.toLowerCase()))&&
  s.pending.every(t=>t.scope===s.phase&&t.at>=0&&(t.status==='offered'||t.at===0))
}
// Keep the stamp with the trusted host manifest. A checksum by itself cannot authenticate an import.
export async function seal7(s,h,p){
 const box=s&&packet(s,h)
 if(!box||!fits(s,p,h))return null
 return {box,stamp:await digest([box,p])}
}
export async function reopen7(box,h,P,p){
 try{
  if(!box||!h.stamp||!P.ready(p))return null
  const s=resume(box.raw,h.run,h.seq),saved=await seal7(s,h,p)
  if(!saved||saved.stamp!==h.stamp||saved.box.binding!==box.binding||box.seq!==s.seq)return null
  return s
 }catch{return null}
}
export function token7(s,h,flags={}){
 const x=s&&nextText(s)
 if(!x||view7(s,flags).id!==x.id||s.seq!==h.seq)return null
 const binding=packet(s,h)?.binding
 return binding?{binding,run:s.run,seq:s.seq,id:x.id,status:x.status,at:x.at}:null
}
export function acknowledge7(s,h,token,type,flags={}){
 const current=token7(s,h,flags)
 if(!current||!token||current.binding!==token.binding)return s
 return answer(s,{...token,type})
}
