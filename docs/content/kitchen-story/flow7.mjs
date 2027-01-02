import {begin,terminal,nextText} from './journal5.mjs'
import {matches} from './source5.mjs'
import {dispatch} from './flow5.mjs'
import {enterRoom} from './room5.mjs'
import {enter8} from './source7.mjs'
import {firewallGuide} from './firewall7.mjs'
import {outcome8} from './result7.mjs'
import {enter9} from './hex7.mjs'
import {auditorGuide} from './auditor7.mjs'
import {close9,papers7} from './papers7.mjs'
import {stage7} from './events7.mjs'

export function reserve7(P,p,cards){
 if(p.phase!=='auditorDone')return null
 const win=P.auditorVictory(p),free=win?.free
 if(!free||win.team.includes(free.hero))return null
 const {key,hero}=free
 const card=cards.find(c=>c.heroId===hero&&c.key===key&&c.kind==='base')
 const owned=P.auditorInventory(p,hero).find(c=>c.key===key)
 if(!card||owned?.tier!=='II'||owned.temporary)return null
 return {hero,key,text:hero[0].toUpperCase()+hero.slice(1)+' je v rezerve. Karta „'+card.name+'“ sa automaticky vylepšila na II.'}
}
const identical=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
// Accept only a receipt minted by the adapter. Do not retain a frame in the journal.
export function project7(api,last,x,flags={}){
 if(!last||!x||x.seq!==last.seq+1||last.phase!==x.before.phase||
    last.campaign!==x.before.campaignNo||!matches(api.path,x.db,x.p))return last
 const {event:e,frame:f,p}=x,P=api.path
 if(e.phase!==p.phase||e.from!==x.before.phase||e.campaign!==p.campaignNo||
    !identical(p.rescued,x.before.rescued)&&!e.back)return last
 if(e.back&&!last.anchor)return null
 const s=begin(last,x.seq,e)
 if(s===last)return last
 s.rescued=e.rescued;s.present=e.present;s.forecast=null;s.retry7=null;s.result7=null
 s.pending=s.pending.filter(t=>t.kind!=='lesson')
 if(e.back){
  const k=P.kitchenState(p)
  s.lastTeam=k.team;s.present=k.roster
  enterRoom(s,{p,event:{...e,visit:2}},P)
  delete s.anchor
  return s
 }
 if(!stage7(p.phase))return last
 s.room=null;s.lastTeam=e.team
 if(flags.spokenLesson)s.used=s.window
 if(e.stage===8){
  enter8(s,e,f,flags)
  firewallGuide(s,e,f,flags)
  outcome8(s,e)
 }else{
  enter9(s,e)
  auditorGuide(s,e,f,flags)
  close9(s,e)
 }
 // On rewind keep learned facts. Restore current-scene access only at its new boundary.
 if(s.epoch){
  s.pending=s.pending.filter(t=>{
   if(t.kind!=='story'||!s.profile.archive.includes(t.id))return true
   s.done[t.id]=s.profile.read.includes(t.id)?'read':'skipped'
   if(!s.known.includes(t.id))s.known.push(t.id)
   return false
  })
 }
 return s
}
export function view7(s,flags={}){
 if(!s||flags.paused)return {owner:'quiet'}
 if(flags.speaking)return {owner:'dialogue'}
 if(flags.spokenLesson&&nextText(s)?.kind==='lesson')return {owner:'quiet'}
 return dispatch(s,flags)
}
export function result7(s,P,p,cards){
 if(!s||s.phase!==p.phase||s.campaign!==p.campaignNo||nextText(s)?.kind==='story')return null
 if(p.phase==='auditorDone'&&terminal(s,'13b'))return {papers:papers7(s),reserve:reserve7(P,p,cards)}
 return s.result7?{text:s.result7}:null
}
