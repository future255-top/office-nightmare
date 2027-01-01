import {phases} from './roster.mjs'
export const strategies=['early','spaced','reserve']
export const experiments=['interval','health','adaptive']
export const reservedTiming=k=>k==='reserve'||experiments.includes(k)
export const banterBoost=k=>({interval:2,health:5,adaptive:3})[k]??0
const moments=new Set(['phase','powerUsed','critical','interrupted','support','narrow','saved','alone','turnaround','triple','down','defeated'])
// Pure policy. No future turns, intended cards or estimated end-of-battle data.
export function windowFor(ctx,events){
 const {timing,boss,bossCount,heroCount,turn,phase,last,tutorial}=ctx
 const important=events.some(e=>moments.has(e.type))
 const minGap=timing==='spaced'?3:2
 if(turn-last<minGap||tutorial&&turn-last<3)return null
 if(!reservedTiming(timing)||tutorial)return events
 if(experiments.includes(timing)){
  const fraction=Number.isFinite(ctx.ratio)?ctx.ratio:0
  const stop=events.some(e=>['defeated','narrow','interrupted','powerUsed','support'].includes(e.type))
  const slow=turn>=5&&fraction>.72
  // Only public progress. No duration estimate from the combat engine.
  if(!stop){
   if(timing==='interval'){
    if(bossCount===3&&turn<16&&fraction>.20)ctx.bossCount=4
    if(!important&&turn>7&&turn-last<Math.min(16,Math.floor(turn/4)+1))return null
   }else{
    const adaptive=timing==='adaptive'
    if((bossCount===3&&fraction>.18&&(!adaptive||turn<76))||
       (bossCount===2&&fraction>.60&&(!adaptive||turn<28))||
       (bossCount===1&&(adaptive?fraction>.74&&turn<42:slow&&turn<10)))ctx.bossCount=4
    if(heroCount===1&&((!important&&fraction>.45&&(!adaptive||turn<18))||
       (adaptive&&turn>=7&&fraction>.72&&turn<54&&!events.some(e=>['alone','saved'].includes(e.type)))))ctx.heroCount=2
    if(adaptive&&!important&&turn>12&&turn-last<Math.min(30,Math.floor(turn/3)))return null
   }
  }
 }
 const rest=phases(boss)-phase
 const cap=timing==='adaptive'&&turn>=96?Math.max(3,4-rest):4-rest
 if(!important&&turn>12&&turn-last<4)return null
 if(!important&&bossCount>=3&&heroCount>=2)return null
 if(bossCount>=cap)ctx.bossCount=4
 // Keep one voice available for a late assist or knockout.
 if(rest&&heroCount===1&&!important&&turn<6)ctx.heroCount=2
 if(turn>1&&bossCount>=3&&!important)return events.filter(e=>['hit','heal','protect','criticalHero','danger'].includes(e.type))
 return events
}
