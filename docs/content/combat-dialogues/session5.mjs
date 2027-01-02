import {encounter5} from './encounter5.mjs'
import {voiceHistory} from './voice-history.mjs'
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
// Local, optional sidecar. Host must supply the identity of the committed revision.
// "offer" advances the existing bridge cursor. Unacknowledged offers expire on restore.
export function session5(cfg,{profile,heard,prior,saved,revision}={}){
 try{
  if(saved&&(saved.version!==1||!revision||revision!==saved.revision||
    saved.heard?.profile!==profile||!saved.bd||!eq(saved.bd.config,cfg)))return null
  const history=voiceHistory(profile,saved?.heard??heard)
  const g=encounter5(cfg,history.prior(cfg.campaignId,prior),saved?.bd)
  if(g.status().fault)return null
  let pending=null,view=saved?.view??null
  if(saved){
   const f=saved.bd.run.engine.log.at(-1)
   if(!f||!eq(view,{battleId:cfg.battleId,seq:f.seq,turn:f.turn,phase:f.phase,outcome:f.outcome,
    alive:f.alive,party:cfg.party,scene:f.blocked})||saved.interrupted!==false&&saved.interrupted!==true)return null
   if(saved.interrupted)g.skip()
  }
  function skip(){pending=null;g.skip()}
  function accept(r,scene=false){
   const a=g.accept(r,scene||g.status().muted)
   if(!a)return null
   pending=null
   view=structuredClone(a.view)
   return a
  }
  function valid(v){
   return !!view&&v&&!v.scene&&!view.scene&&['battleId','turn','phase','seq','outcome','party','alive'].every(k=>eq(v[k],view[k]))
  }
  function offer(v){
   if(!valid(v)){skip();return null}
   if(pending)return null
   const line=g.next(v)
   if(!line)return null
   const token=JSON.stringify([cfg.battleId,v.seq,line.id])
   pending={line,token}
   return structuredClone(pending)
  }
  function ack(token,v){
   if(!pending||pending.token!==token)return false
   if(!valid(v)){skip();return false}
   history.heard(pending.line)
   pending=null
   return true
  }
  function save(rev){
   if(!view||typeof rev!=='string'||!rev.trim()||g.status().fault)return null
   return {version:1,revision:rev,view:structuredClone(view),heard:history.save(),bd:g.save(),interrupted:!!pending}
  }
  return {accept,offer,ack,skip,save,status:g.status,heard:history.save,
   memory:()=>history.prior(cfg.campaignId,g.memory()),
   setMuted(value){if(value)skip();g.setMuted(value)}}
 }catch{return null}
}
