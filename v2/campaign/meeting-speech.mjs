// Optional bridge for MP79. Stage the voice snapshot inside the existing slot
// transaction. Never publish an offer from a speculative or rejected command.
import recipes from '../live/combo-data.mjs'
import {scratch} from '../../docs/content/meta-progression/ledger5.mjs'
export function meetingSpeech(channels,P,Flow,BD,Session){
 if(!BD||!Session)return channels
 function stage(s,p,q,action,cmd){
  const d=channels.stage(s,p,q,action,cmd)
  const [op,move]=action
  if(!d||d.version!==6||d.suspended||d.voice||d.book?.phase!==q.phase||
     !['confirmMeeting','commitMeeting'].includes(op))return d
  try{
   const r=BD.readCommit(P,scratch(P,q),{source:'commit',prior:p,state:q,stage:7,
    move:op==='commitMeeting'?move:undefined,recipes})
   if(!r)return d
   const old=s.dialogue,profile=s.run
   const resume=()=>old?.voice&&old.cfg?.stage===7&&old.cfg.campaignId===profile?
    Session.session5(old.cfg,{profile,saved:old.voice,revision:old.voiceRevision}):null
   const start=!r.move||r.reset
   const cfg=start?BD.config5(r,{run:profile,seed:17,timing:'salient'}):old.cfg
   const v=start?Session.session5(cfg,{profile,heard:d.heard,prior:resume()?.memory()}):resume()
   const b=d.book
   const blocked=Flow.dispatch(b,{optional:true}).owner!=='quiet'||b.used===b.window||
    q.phase==='free7'||q.phase==='meetingDone'
   const a=v?.accept(r,blocked)
   if(!a)return d
   const voice=v.save(d.rev)
   if(!voice)return d
   // Reserve this turn once, even if the player dismisses the line.
   const book=a.count&&!blocked?{...b,used:b.window}:b
   return {...d,book,cfg,voice,voiceRevision:d.rev,heard:v.heard()}
  }catch{return d}
 }
 return {...channels,stage}
}
