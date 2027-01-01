// Host-owned commit boundary. This module imports no engine or simulator.
import {dialogueBridge} from './safe.mjs'
const ids=['aegis','chronos','ember','elixir']
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const total=a=>a.reduce((n,x)=>n+x,0)
const alive=h=>h.team.filter(t=>t.hp>0).map(t=>t.id)
const outcome=s=>s.life.some(Boolean)?s.boss?'active':'win':s.boss?'loss':'draw'
const stage=s=>s.b?'keeper':'hydra'
const phase=s=>s.b&&s.late?2:1
const getParty=a=>a.slots.map(i=>ids[i])
export function clientConfig(p,ctx,{profile,draws=0,timing='reserve',tutorial=false,personal=false,seed=1}={}){
 const run=p.run
 if(!profile||!Number.isSafeInteger(draws)||draws<0||!p.campaignNo||p.edition!=='D5'||
    p.phase!==stage(run.s)||!run.entry||run.s.b&&run.attempt===0&&run.exchange===undefined)
  throw Error('Chýba potvrdený vstup')
 const campaignId=JSON.stringify([profile,p.campaignNo,run.seed,p.route[0],p.difficulty])
 const party=getParty(ctx.a)
 const battleId=JSON.stringify([campaignId,p.phase,run.attempt,draws,party])
 return {campaignId,battleId,party,boss:p.phase,seed,timing,tutorial,liveEvents:true,
   attempt:run.attempt+draws+1,mode:'story',personal,profile,draws}
}
function snapshot(s,party,max,maxBoss){
 return {team:party.map((id,i)=>({id,hp:s.life[i],max:max[i],shield:s.sh[i]})),boss:s.boss,maxBoss,ward:s.ward}
}
export function comboEvidence(f,known){
 const end=f.id==='end'
 const turn=end?f.before.combos:f.after.combos
 if(!turn||!Array.isArray(known))return []
 const seen=new Set()
 return (f.combinations??[]).flatMap(e=>{
  const id=e.id
  if(!Number.isInteger(id)||id<1||id>85||seen.has(id)||!known.includes(id)||
    !(turn.pairs.includes(id)||turn.secret===id&&turn.armed))return []
  if(!end&&(turn.plays.at(-1)?.key!==f.id||f.before.combos?.pairs.includes(id)||
    f.before.combos?.secret===id))return []
  if(end&&!([10,11,46,60].includes(id)))return []
  seen.add(id)
  const effect={damage:e.damage??0,blocked:e.blocked??0,healing:e.healing??[],shields:e.shields??[]}
  const changed=effect.damage+effect.blocked+total(effect.healing)+total(effect.shields)>0
  return [{id,stage:end?'settled':e.pending?'pending':'immediate',energy:end?0:e.energy??0,
   evaluated:!e.pending&&['damage','healing','shields','blocked'].every(k=>Object.hasOwn(e,k)),
   changed,...effect}]
 })
}
function project(cfg,r){
 if(!r||r.source!=='commit'||r.written!==true||r.battleId!==cfg.battleId||
    !Number.isSafeInteger(r.seq)||r.seq<1)return null
 const {prior:p,current:q,ctx,frame:f,seq}=r
 const {a}=ctx,party=cfg.party,run=p.run
 const check=clientConfig(p,ctx,cfg)
 if(check.battleId!==cfg.battleId||!equal(check.party,party)||check.boss!==cfg.boss||
    q.campaignNo!==p.campaignNo||q.run?.seed!==run.seed||q.run.attempt!==run.attempt||
    q.difficulty!==p.difficulty||q.run.team!==run.team||!equal(q.route,p.route)||
    q.run.exchange!==run.exchange||!equal(q.run.entry,run.entry))return null
 const s=run.s,x=f?.after??s
 if(outcome(s)!=='active'||x.b!==s.b)return null
 const result=outcome(x),draw=result==='draw',win=result==='win'
 if((win?q.phase!==(s.b?'04b':'03b'):q.phase!==p.phase)||
    (draw?!(q.retry==='draw'&&equal(q.run.s,run.entry)):!equal(q.run.s,x)))return null
 const first=r.kind==='start'
 if(first?seq!==1||f||!equal(s,run.entry):r.kind!=='action'||seq===1||!f||!equal(f.before,s))return null
 const prev=snapshot(s,party,a.life,run.entry.boss),next=snapshot(x,party,a.life,run.entry.boss)
 const packet={source:'commit',battleId:cfg.battleId,model:s.b+1,seq,
  turn:phase(x)>phase(s)?x.turn:s.turn,phase:phase(x),previousPhase:phase(s),
  outcome:result,scene:r.scene===true,steps:[]}
 const step={confirmed:true,before:prev,after:next}
 packet.steps.push(step)
 const facts=[]
 function add(type,details={}){facts.push({type,...details})}
 if(first){
  step.action='start'
  add(cfg.attempt>1?'retry':'open',{aid:run.aid,exchange:run.exchange??null})
 }else{
  const end=f.id==='end',ult=f.id.startsWith('!')
  const combos=comboEvidence(f,q.discoveries)
  for(const c of combos)add('combination',c)
  if(!end){
   const actor=party[f.owner]
   if(!actor||!s.life[f.owner]||ids[f.hero]!==actor||ult&&f.id!=='!'+f.hero||
     !ult&&!s.hand.some(k=>a.active(k)===f.id&&a.owner(k)===f.owner))return null
   Object.assign(step,{actor,action:ult?'ultimate':'card',recipes:combos.map(c=>c.id),
    direct:!f.combinations?.length})
   add(step.action,{actor,key:f.id})
   if(result==='active'){
    const from=f.intent.target,to=a.intent(x).target
    if(!equal(from,to))add('targetChanged',{from:from.map(i=>party[i]),to:to.map(i=>party[i])})
   }
  }else{
   step.action='end'
   const z=f.strike
   if(!z)return null
   if(z.fortify){
    step.mechanic='dataProtection'
    step.effect=s.before-s.boss+z.tick>=18?'denied':'mechanic'
   }else if(!f.lethal&&z.forces?.length===3){
    const forces=z.forces,blocked=f.stop
    if(blocked.length!==3||blocked.some((n,i)=>n!==Math.min(s.sh[i],forces[i])))return null
    const loss=forces.map((n,i)=>Math.min(s.life[i],n-blocked[i]))
    Object.assign(step,{forces:[...forces],blocked:[...blocked],loss})
    if(total(blocked))add(total(forces)===total(blocked)?'blocked':'partial',
      {blocked:[...blocked],loss,targets:z.target.map(i=>party[i])})
    if(s.b&&s.t===1&&!f.intent.variant&&total(loss)>0)
     Object.assign(step,{mechanic:'overtime',effect:'mechanic'})
   }
   for(const [i,n] of (f.gains??[]).entries())if(n>0)add('healing',{target:party[i],amount:n,source:'recovery'})
  }
  for(const [i,hp] of x.life.entries()){
   if(!hp&&s.life[i])add('down',{target:party[i]})
   if(!end){
    const amount=hp-s.life[i]-total(combos.map(c=>c.healing[i]??0))
    if(amount>0)add('healing',{target:party[i],amount,actor:step.actor,source:step.action})
   }
  }
  if(phase(x)>phase(s))add('phase',{phase:phase(x)})
  if(result!=='active')add(result)
 }
 if((first||x.turn!==s.turn)&&x.tactics?.redirected)add('redirected',{to:x.target.map(i=>party[i])})
 return {packet,facts,view:{battleId:cfg.battleId,party:[...party],seq,turn:packet.turn,phase:packet.phase,
   alive:alive(next),outcome:result,scene:packet.scene}}
}
export function clientReceipt(cfg,input){
 try{return project(cfg,input)}catch{return null}
}
export function clientBridge(cfg,prior,snapshot){
 const bridge=dialogueBridge(cfg,prior,snapshot)
 return {...bridge,accept(r){
  const receipt=clientReceipt(cfg,r)
  if(!receipt||r.seq!==bridge.status().seq+1||bridge.status().fault)return null
  const count=bridge.accept(receipt.packet)
  return bridge.status().fault?null:{...receipt,count}
 }}
}
