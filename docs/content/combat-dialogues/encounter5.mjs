// Browser-safe B11.11a / B11.12c adapter. The caller owns persistence and the commit callback.
import {dialogueBridge} from './safe.mjs'
import {bosses} from './roster.mjs'
import {resolve5} from './reactions5.mjs'
import {details} from './mechanics5.mjs'
import {meetingFacts} from './mechanics6.mjs'
const ids=['Inbox','Dashboard','Query','Sas','Meeting']
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const alive=h=>h.team.filter(x=>x.hp>0).map(x=>x.id)
const party=h=>h.team.map(t=>t.id)
const board=h=>({maxBoss:h.maxBoss,boss:h.boss,ward:h.ward,team:h.team.map(({id,max,hp,shield})=>({id,max,hp,shield}))})
const position=(s,id)=>s[id+'Log']?.events??[]
export function lineage(s){
 return JSON.stringify([s.campaignNo,s.run.seed,s.route[0],s.difficulty,
  s.kitchen?.events?.filter(e=>e[0]==='return').length??0,
  ...(s.secondKitchen?[s.secondKitchen.events]:[])])
}
// This is the live trust boundary. No previews, cached commands or proposed transitions.
export function readCommit(path,storage,{source,stage,prior,state,move,recipes}={}){
 try{
  const name=ids[stage-3],id=name.toLowerCase(),read=path['current'+name]
  if(source!=='commit'||!state||!same(path.readSave(storage),state)||state.edition!=='D5')return null
  if(stage===7&&storage.getItem(path.checkpoint)!==JSON.stringify(state))return null
  const log=position(state,id)
  const after=read(state)
  if(!after)return null
  const base={source,stage,campaignNo:state.campaignNo,contract:state.difficulty,confirmed:true,
   discoveries:state.discoveries,after,lineage:lineage(state),offset:log.length}
  if(stage===7&&recipes)base.recipes=recipes
  if(!move){
   if(state.phase!==id+'Opening'||log.length||after.last)return null
   return {...base,before:null,move:null}
  }
  if(![id,id+'Opening'].includes(prior.phase)||lineage(prior)!==base.lineage||
    !([id,'free'+stage].includes(state.phase)||stage===7&&state.phase==='meetingDone'&&prior.secondKitchen.events.some(e=>e[0]==='return'&&e[1]))||move[0]==='draw')return null
  const old=position(prior,id),tail=log.slice(old.length)
  if(!same(log.slice(0,old.length),old)||!same(tail[0],move))return null
  const draw=tail.length===2&&same(tail[1],['draw'])
  if(!draw&&tail.length!==1)return null
  const before=read(prior)
  if(!before)return null
  const retry=move[0]==='retry'
  if(retry||draw){
   if(after.last||after.attempt!==before.attempt+Number(retry)||
      before.battle.outcome!==(retry?'loss':'active')||after.battle.heroes.turn!==1)return null
   return {...base,before:null,move:null,reset:retry?'retry':'draw'}
  }
  if(before.attempt!==after.attempt||!same(move,after.last?.move))return null
  return {...base,before,move}
 }catch{return null}
}
export function config5(entry,{run,seed=1,timing='salient',personal=true,tutorial=false}={}){
 if(!run||typeof run!=='string'||!entry?.confirmed||entry.source!=='commit'||entry.move||
    entry.before||entry.after.last||entry.after.battle.heroes.turn!==1||entry.after.battle.outcome!=='active'||
    !ids[entry.stage-3])throw Error('Chýba potvrdený začiatok')
 const partyIds=party(entry.after.battle.heroes),boss=bosses[entry.stage-1]
 const branch=entry.lineage??JSON.stringify([entry.campaignNo,entry.contract])
 const battleId=JSON.stringify([run,branch,boss,entry.offset,entry.after.attempt,partyIds])
 return {campaignId:run,battleId,boss,party:partyIds,stage:entry.stage,branch,base:entry.offset,
  attempt:entry.after.attempt+1+Number(entry.reset==='draw'),engineAttempt:entry.after.attempt,
  seed,timing,personal,tutorial,liveEvents:true,mode:'story'}
}
// Only accept values from readCommit or an offline checked trace. No storage reads here.
export function project5(cfg,r){
 try{
  if(r?.source!=='commit'||!r.confirmed||cfg.stage!==r.stage||cfg.engineAttempt!==r.after.attempt||
    cfg.branch!==(r.lineage??JSON.stringify([r.campaignNo,r.contract])))return null
  const {before,after,move}=r,seq=r.offset-cfg.base+1
  const opening=seq===1
  if(!Number.isSafeInteger(seq)||seq<1||opening!==(!move&&!before&&!after.last)||
    !opening&&(!same(move,after.last.move)||before.attempt!==after.attempt||
      !same(before.announcement,after.last.announcement)||before.battle.outcome!=='active'))return null
  if(cfg.stage===7&&!opening&&!before.legal.moves.some(m=>same(m,move)))return null
  const prev=before??after,a=prev.battle.heroes,b=after.battle.heroes
  if(!same(cfg.party,party(a))||!same(cfg.party,party(b)))return null
  const phase=after.announcement?.phase??prev.announcement.phase,previousPhase=prev.announcement.phase
  const turn=phase>previousPhase?b.turn:a.turn
  const step={confirmed:true,action:'start',before:board(a),after:board(b)}
  const facts=[],add=(type,data={})=>facts.push({type,...data})
  if(opening)add(r.reset??'open',{aid:after.aid})
  else{
   const [key]=move,l=after.last,z=l.result
   if(key==='end'){
    if(!z)return null
    step.action='end'
    if(z.strike){
     const {name,target,forces}=z.strike
     Object.assign(step,{forces:[...forces],blocked:[...z.blocked],loss:[...z.loss]})
     add('response',{name,target:target.map(j=>cfg.party[j]),forces:[...forces],loss:[...z.loss]})
     if(z.blocked.some(Boolean))add(forces.every((n,j)=>n===z.blocked[j])?'blocked':'partial')
    }else if(z.tick>0)add('burn')
   }else if(key==='discard')step.action='discard'
   else{
    const ult=/^![012]$/.test(key)
    const actor=ult?cfg.party[Number(key[1])]:before.battle.deck.find(c=>c.key===key)?.owner
    if(!alive(a).includes(actor)||!ult&&!a.hand.includes(key))return null
    const recipes=l.earned.filter(id=>r.discoveries?.includes(id))
    Object.assign(step,{actor,action:ult?'ultimate':'card',recipes,direct:!l.earned.length})
    add(step.action,{actor})
    if(recipes.length)add('earned',{recipes,refund:l.refund})
   }
   if(a.turn===b.turn&&after.announcement&&!same(before.announcement.target,after.announcement.target))
    add('targetChanged',{from:before.announcement.target.map(i=>cfg.party[i]),to:after.announcement.target.map(i=>cfg.party[i])})
   for(const id of alive(a))if(!alive(b).includes(id))add('down',{id})
   if(phase>previousPhase)add('phase',{phase})
   details(r,step,add)
   if(r.stage===7)meetingFacts(r,step,add,facts)
   else resolve5(cfg.boss,facts,step)
   if(after.battle.outcome!=='active')add(after.battle.outcome)
  }
  if((opening||a.turn!==b.turn)&&after.announcement)add('announcement',{name:after.announcement.name,
   targets:after.announcement.target.map(i=>cfg.party[i])})
  const {battleId,stage:model}=cfg,outcome=after.battle.outcome
  const packet={source:'commit',battleId,model,seq,turn,phase,previousPhase,outcome,steps:[step]}
  return {facts,packet,view:{battleId,seq,turn,phase,outcome,alive:alive(b),party:[...cfg.party],scene:false}}
 }catch{return null}
}
export function encounter5(cfg,prior,snapshot){
 const voice=dialogueBridge(cfg,prior,snapshot)
 return {...voice,accept(r,scene=false){
  if(voice.status().fault||r?.offset!==cfg.base+voice.status().seq)return null
  const ack=project5(cfg,r)
  if(!ack)return null
  ack.view.scene=ack.packet.scene=!!scene
  const count=voice.accept(ack.packet)
  return voice.status().fault?null:{...ack,count}
 }}
}
