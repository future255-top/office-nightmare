import {confirmedFrame} from './adapter.mjs'
import {chairCue} from './voices6.mjs'
import {validCue} from './reactions5.mjs'
import {reward} from './rewards.mjs'

// Only the selected, committed transition may reach this function.
// The pre-step fields are copied before play, never read from a mutable preview.
export function receipt(model,before,after,r,move,power){
 const z=r?.strike, end=move==='end'
 const fact=(mechanic,ok)=>({mechanic,effect:ok?'mechanic':'denied'})
 const resolved=key=>typeof r?.interrupted==='boolean'?fact(key,!r.interrupted):null
 if(model===14&&move==='mirror'&&after.opening?.check?.copies>0)
  return fact('illusion',after.opening.check.missed>0)
 if(model===13&&!end&&before.locks>after.locks?.length)return fact('lock',false)
 if(!end||!z)return null
 switch(model){
  case 1:return z.fortify?resolved('dataProtection'):null
  case 2:return z.name==='Nadčas'&&r.loss?.some(x=>x>0)?fact('overtime',true):null
  case 3:return r.after?.spam>0?fact('spam',true):null
  case 4:return z.refresh?resolved('refresh'):null
  case 5:return z.healCap&&(z.heal>0||r.interrupted)?resolved('rollback'):null
  case 6:return z.name==='Obnovené záznamy'&&r.after?.minions?.some(Boolean)?fact('records',true):null
  case 7:return z.name==='Tichý súhlas'?resolved('silence'):null
  case 8:return z.protocol==='repair'&&(r.healed>0||r.interrupted)?resolved('protocol'):null
  case 9:return z.added>0&&r.after?.findings>before.findings?fact('finding',true):
   z.spread&&r.interrupted===true&&z.needed===0?fact('finding',false):null
  case 10:return before.seal?fact('seal',true):null
  case 11:return after.event==='pending'?fact('goal',false):null
  case 12:return before.copy&&!power?fact('copy',true):null
  case 13:return before.locks>0?fact('lock',true):null
 }
 return null
}

export function confirmedLiveFrame(config,packet){
 const f=confirmedFrame(config,packet)
 if(!f||f.outcome!=='active')return f
 const h=packet.steps.at(-1).after
 f.ratio=Math.min(1,h.boss/h.maxBoss)
 for(const s of packet.steps){
  if(config.stage===7&&packet.model===7&&s.secondVoice&&f.alive.includes(s.actor))
   f.events.push({type:'floorReply',actor:s.actor,count:2})
  if(config.stage===packet.model&&(config.boss==='meeting'?chairCue(s.cue):validCue(config.boss,s.cue)))f.events.push({type:'reaction',cue:s.cue})
  if(s.action!=='card'||!f.alive.includes(s.actor))continue
  for(const id of new Set(s.recipes??[])){
   const r=reward(id)
   if(r&&s.actor===r.last&&f.alive.includes(r.first)&&
     [r.first,r.last].every(id=>s.before.team.some(t=>t.id===id&&t.hp>0))&&
     !f.events.some(e=>e.recipe===id))
    f.events.push({type:'rewardCombo',actor:s.actor,...r})
  }
 }
 // The last confirmed resolution wins within the same presentation window.
 const last=f.events.findLast(e=>e.mechanic)
 if(last)f.events=f.events.filter(e=>!e.mechanic||e===last)
 return f
}
