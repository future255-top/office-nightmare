import {fresh7,choose7,lookup7} from './selector7.mjs'
import {verified7} from './receipt7.mjs'
const positive=n=>Number.isSafeInteger(n)&&n>=0
const label=s=>typeof s==='string'&&s.trim().length>0
const free=m=>m?.owner==='free'&&!m.scene&&!m.reward&&!m.mandatory&&!m.paused&&!m.confession&&!m.tutorial
const team=f=>f.battle.heroes.team.filter(t=>t.hp>0).map(t=>t.id)
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
// One instance per confirmed battle, isolated from the authoritative save.
// The host supplies current slot + revision on every display request.
export function session7({run,slot,stage,seed=0,saved,current,lookup=lookup7,muted=false}={}){
 const key=[run,slot,stage,seed]
 let broken=!label(run)||![1,2,3].includes(slot)||![8,9].includes(stage)||!positive(seed)
 let book={v:1,key,offset:-1,revision:-1,attempt:0,turn:0,branch:null,policy:fresh7(seed)}
 let pending=null
 const bound=m=>m?.run===run&&m.slot===slot&&m.stage===stage
 if(saved!=null){
  try{
   const s=structuredClone(saved),p=s.policy
   if(s.v!==1||!same(s.key,key)||!bound(current)||s.revision!==current.revision||s.eventId!==current.eventId||
     !positive(s.revision)||!label(s.eventId)||!label(s.branch)||!positive(s.offset)||!positive(s.turn)||
     !positive(s.attempt)||!positive(p.seed)||!Number.isInteger(p.last)||p.last>s.turn||
     !positive(p.team)||p.team>2||!positive(p.boss)||p.boss>4||
     !Array.isArray(p.used)||p.used.length>6||p.used.length!==new Set(p.used).size||
     !p.used.every(label)||p.used.length<p.boss+Number(p.team>0)||p.used.length>p.boss+p.team)broken=true
   else {book=s;book.policy.ally=null}
  }catch{broken=true}
 }
 const skip=()=>{pending=null}
 function accept(r,m){
  try{
   if(broken||!bound(m)||!label(m.eventId)||!positive(m.revision)||m.revision<=book.revision||
      m.eventId===book.eventId||!verified7(r)||r.stage!==stage)return null
   const first=book.offset===-1
   if(first?r.offset!==0:book.branch!==r.branch||r.offset!==book.offset+(r.reset==='draw'?2:1)||
      r.after.attempt!==book.attempt+Number(r.reset==='retry'))return null
   skip()
   const next=first||r.reset?fresh7(seed+r.after.attempt):book.policy
   const v=choose7(next,r,{blocked:muted||!free(m),lookup})
   if(!v)return null
   book={v:1,key,branch:r.branch,revision:m.revision,eventId:m.eventId,offset:r.offset,
    attempt:r.after.attempt,turn:v.event.turn,policy:v.state}
   pending=v.lines.length?{lines:v.lines,alive:team(r.after),index:0}:null
   return {count:v.lines.length,turn:book.turn,reason:v.reason,event:v.event,meaning:v.meaning}
  }catch{skip();return null}
 }
 function next(m){
  try{
   if(!pending||muted||!free(m)||!bound(m)||m.eventId!==book.eventId||m.revision!==book.revision||
     m.index!==pending.index||!same(m.alive,pending.alive)){skip();return null}
   const l=pending.lines[pending.index++]
   if(!pending.alive.includes(l.speaker)&&l.speaker!==(stage===8?'firewall':'auditor')){skip();return null}
   if(pending.index===pending.lines.length)skip()
   return {...l}
  }catch{skip();return null}
 }
 return {accept,next,skip,setMuted(value){skip();muted=!!value},
  save:()=>broken||book.offset<0?null:structuredClone(book)}
}
// A host can opt out altogether. Load optional code outside its transaction.
export async function connect7(enabled,loader,config){
 try{return enabled?(await loader()).session7(config):null}catch{return null}
}
