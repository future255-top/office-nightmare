import {confirmedLiveFrame} from './events.mjs'
import {confirmedFrame} from './adapter.mjs'
import {liveDialogue,readMemory,initialMemory} from './memory.mjs'
import {deliveryCatalog as catalog} from './dialogue.mjs'
const version='bd-live-2'
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const check=x=>{if(!x)throw Error('dialogue state mismatch')}
const texts=new Map(catalog.flatMap(x=>x.lines.map(l=>[l.id,l])))
// One bridge per battle. An invalid log mutes text only, never advances gameplay.
export function dialogueBridge(options,prior=null,snapshot=null,lookup=id=>texts.get(id)){
 let cfg,run,muted=false,fault=null,last=0,frame=null,ids=[],cursor=0,baseline
 function fail(code){fault=code;ids=[];cursor=0}
 function consume(f){
  const out=run.advance(f)
  if(f.seq<=last)return
  last=f.seq
  frame=f
  ids=out.map(x=>x.id)
  cursor=0
 }
 try{
  cfg=structuredClone(options)
  baseline=readMemory(prior,cfg.campaignId)
  if(snapshot!==null){
   check(snapshot.version===version&&same(cfg,snapshot.config))
   const {initial,engine}=snapshot.run
   check(initial.campaignId===cfg.campaignId&&engine.config.battleId===cfg.battleId)
   run=liveDialogue(cfg,initial)
   for(const f of engine.log){
    // recall is derived from memory on every replay
    consume({...f,events:f.events.filter(x=>x.type!=='recall')})
   }
   check(same(run.save(),snapshot.run)&&same(ids,snapshot.ids))
   check(Number.isSafeInteger(snapshot.cursor)&&snapshot.cursor>=0&&snapshot.cursor<=ids.length)
   check(typeof snapshot.muted==='boolean')
   cursor=snapshot.cursor;muted=snapshot.muted
  }else run=liveDialogue(cfg,baseline)
 }catch{fail('restore')}
 function accept(packet){
  if(fault)return 0
  try{
   if(packet?.source!=='commit'||packet.battleId!==cfg.battleId)return 0
   if(Number.isSafeInteger(packet.seq)&&packet.seq<=last)return 0
   const f=(cfg.liveEvents===true?confirmedLiveFrame:confirmedFrame)(cfg,packet)
   check(f&&f.seq===last+1)
   if(muted)f.blocked=true
   consume(f)
   return ids.length
  }catch{fail('frame');return 0}
 }
 function skip(){cursor=ids.length}
 function next(view){
  if(fault||muted||cursor>=ids.length)return null
  try{
   if(!view||view.battleId!==cfg.battleId||view.phase!==frame.phase||view.turn!==frame.turn||
     view.seq!==last||view.scene||!same(view.party,cfg.party)||!same(view.alive,frame.alive)||
     view.outcome!==frame.outcome){skip();return null}
   const id=ids[cursor++],line=lookup(id),source=texts.get(id)
   if(!line?.text?.trim()||line.id!==id||line.speaker!==source.speaker){skip();return null}
   if(line.speaker!==cfg.boss&&!view.alive.includes(line.speaker)){skip();return null}
   return {id,speaker:line.speaker,text:line.text}
  }catch{skip();return null}
 }
 function save(){
  if(fault)return null
  try{return structuredClone({version,config:cfg,run:run.save(),ids,cursor,muted})}
  catch{fail('save');return null}
 }
 return {accept,next,skip,save,setMuted(value){muted=!!value;if(muted)skip()},
  status:()=>({fault,muted,seq:last,pending:ids.length-cursor}),
  memory:()=>fault?structuredClone(baseline??initialMemory(null)):run.memory()}
}
