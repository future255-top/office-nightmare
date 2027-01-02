import assert from 'node:assert/strict'
import {config5,encounter5} from './encounter5.mjs'
import {groupForLine,voiceHistory} from './voice-history.mjs'
import {confirmedLiveFrame} from './events.mjs'

const meaning=g=>[g.cue??g.event,...g.lines.map(l=>l.speaker).sort()].join('/')
// Measurement only. History contains spoken groups, no board state or suggested move.
export function listen(rs,{run='one',seed=47,timing='salient',heard,mute=false,blocked=()=>false}={}){
 const hist=voiceHistory('test',heard),cfg=config5(rs[0],{run,seed,timing})
 const voice=encounter5(cfg,hist.prior(run))
 if(mute)voice.setMuted(true)
 let boss=0,team=0,pairs=0,last=null,minGap=null,collisions=0,choices=0
 const log=[],meanings=[],texts=[],times=[]
 for(const r of rs){
  const scene=blocked(r),before=JSON.stringify(r),start=performance.now()
  const a=voice.accept(r,scene)
  assert.ok(a,'step '+r.offset+' '+voice.status().fault)
  const lines=Array.from({length:a.count},()=>voice.next(a.view))
  times.push(performance.now()-start)
  assert.ok(lines.length<=2)
  assert.equal(voice.accept(r),null)
  assert.equal(voice.next(a.view),null)
  assert.equal(JSON.stringify(r),before)
  const {turn,outcome}=a.view
  const gap=last==null?null:turn-last
  const events=confirmedLiveFrame(cfg,a.packet).events
  const groups=new Set()
  for(const l of lines){
   const g=groupForLine(l.id)
   assert.ok(a.view.alive.includes(l.speaker)||cfg.boss===l.speaker)
   if(l.speaker===cfg.boss)boss++
   else team++
   if(!groups.has(g.id)){
    if(g.kind==='pair')pairs++
    meanings.push(meaning(g))
    groups.add(g.id)
   }
   texts.push(l.text)
   hist.heard(l)
  }
  if(lines.length){
   if(scene||mute||gap!==null&&gap<2)collisions++
   if(gap!==null)minGap=Math.min(gap,minGap??Infinity)
   last=turn
  }
  if(events.length>1)choices++
  const reason=lines.length?[...groups].join(' + '):mute?'off':scene?'priority':
   ['loss','draw'].includes(outcome)?outcome:gap!==null&&gap<2?'gap':
   !events.length?'noCue':'policy'
  log.push({step:r.offset,turn,move:r.move,attack:r.after.last?.result?.strike?.name,
    facts:a.facts.map(f=>f.type),events:events.map(e=>e.cue??e.type),reason,lines})
 }
 const repeated=a=>a.length-new Set(a).size
 assert.ok(boss<=4&&team<=2&&pairs<=1&&!collisions)
 return {stats:{turns:log.at(-1).turn,outcome:rs.at(-1).after.battle.outcome,boss,team,pairs,minGap,collisions,choices,
  repeatMeaning:repeated(meanings),repeatText:repeated(texts)},texts,meanings,log,times,heard:hist.save()}
}
