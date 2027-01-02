import {dispatch} from './flow5.mjs'
import {packet,reopen} from './meeting6.mjs'
// Project an already accepted MP66 decision. Do not execute it a second time.
import {confirmed} from './source5.mjs'
export function receipt6(api,ledger,before,after,cmd,result){
 try{
  const cur=root=>root.slots[cmd.slot-1].current
  if(result.duplicate||cmd.expected!==before.revision||result.revision!==cmd.expected+1||
   after.revision!==result.revision||cur(after).run!==cmd.run||cur(before).run!==cmd.run||
   after.slots[cmd.slot-1].receipts.at(-1)?.id!==cmd.id)return null
  const p=ledger.current(cur(after)),old=ledger.current(cur(before))
  const db=ledger.scratch(api.path,old)
  return confirmed(api,db,old,()=>{db.setItem(api.path.checkpoint,JSON.stringify(p));return p})
 }catch{return null}
}
export function priority6(s,channels={}){
 if(!s||channels.paused||channels.mismatch||channels.resumed)return {owner:'quiet',block:true}
 const current=dispatch(s,channels)
 return {...current,block:current.owner!=='quiet'||s.used===s.window||!!channels.spokenLesson}
}
export function bridge55(bd,path,s,x,move,previous,host,flags={}){
 try{
  const stage=x.event.stage
  if(stage<3||stage>6||s.run!==host.run||s.seq!==x.seq||x.p.phase!==s.phase)return null
  const r=bd.readCommit(path,x.db,{source:'commit',stage,prior:x.before,state:x.p,move})
  if(!r)return null
  let cfg=previous?.cfg,voice=previous?.voice
  if(!r.move){
   cfg=bd.config5(r,{run:s.run,seed:host.voiceSeed})
   voice=bd.session5(cfg,{profile:host.profile,heard:previous?.voice.heard()})
  }
  if(!voice||cfg.campaignId!==s.run||cfg.stage!==stage)return null
  const {view}=bd.project5(cfg,r)
  const decision=priority6(s,flags)
  const c={source:'commit',stage,turn:view.turn,result:view.outcome,run:s.run,
   battle:cfg.battleId,window:s.window,seq:s.seq}
  const ks={owner:decision.block?decision.owner:null,state:{...c,used:s.used===s.window}}
  const a=bd.gated5(voice,cfg,r,ks,c,flags)
  if(!a||decision.block&&a.count){voice.skip();return null}
  return {cfg,voice,a,blocked:decision.block}
 }catch{return null}
}
export function snapshot6(s,host,bd){
 const box=packet(s,host)
 if(!box)return null
 const saved=bd?.voice.save(box.binding)
 if(bd&&!saved)return null
 return {box,saved,cfg:bd?.cfg}
}
export function restore6(snapshot,h,path,p,bd){
 const s=reopen(snapshot?.box,h,path,p)
 if(!s)return null
 const {cfg,saved,box}=snapshot
 if(!saved)return {s}
 const voice=bd.session5(cfg,{profile:h.profile,saved,revision:box.binding})
 return voice&&cfg.campaignId===s.run?{s,voice,cfg}:null
}
