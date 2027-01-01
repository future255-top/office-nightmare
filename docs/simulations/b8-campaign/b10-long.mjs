// Diagnostic replay only. Never include extended outcomes in the standard cohort.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const target=new URL('./campaign15.mjs',import.meta.url).href
registerHooks({load(url,ctx,next){
 const r=next(url,ctx)
 if(url!==target)return r
 const src=r.source.toString(),guard='s.heroes.turn>120||action>=1024'
 assert.equal(src.split(guard).length,2)
 return {...r,source:src.replace(guard,'s.heroes.turn>600||action>=5120')
 .replace('  const step=skill.play(s,move)',`
  if(k==='end'&&h.turn>=100&&h.turn%20===0)console.error(h.turn,h.boss,h.ward,h.team.map(t=>t.hp))
  const step=skill.play(s,move)`)}
}})
process.argv.splice(2,Infinity,'steady','40000','50003-elixir')
await import('./b10-run.mjs')
