import {phases} from './roster.mjs'
export const strategies=['early','spaced','reserve']
const moments=new Set(['phase','powerUsed','critical','interrupted','support','narrow','saved','alone','turnaround','triple','down','defeated'])
// Pure policy. No future turns, intended cards or estimated end-of-battle data.
export function windowFor(ctx,events){
 const {timing,boss,bossCount,heroCount,turn,phase,last,tutorial}=ctx
 const important=events.some(e=>moments.has(e.type))
 const minGap=timing==='spaced'?3:2
 if(turn-last<minGap||tutorial&&turn-last<3)return null
 if(timing!=='reserve'||tutorial)return events
 const rest=phases(boss)-phase
 const cap=4-rest
 if(!important&&turn>12&&turn-last<4)return null
 if(!important&&bossCount>=3&&heroCount>=2)return null
 if(bossCount>=cap)ctx.bossCount=4
 // Keep one voice available for a late assist or knockout.
 if(rest&&heroCount===1&&!important&&turn<6)ctx.heroCount=2
 if(turn>1&&bossCount>=3&&!important)return events.filter(e=>['hit','heal','protect','criticalHero','danger'].includes(e.type))
 return events
}
