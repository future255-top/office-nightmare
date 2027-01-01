// Temporary interventions on automatic choices only. Run with Node 24.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const [variant,offset,only]=process.argv.slice(2)
assert(['crossS','crossR','anchor','solo','attack','retry'].includes(variant))
const target=new URL('./campaign15.mjs',import.meta.url).href
let loaded=false
registerHooks({load(url,ctx,next){
 const r=next(url,ctx)
 if(url!==target)return r
 let src=r.source.toString()
 function change(a,b){
  assert.equal(src.split(a).length,2)
  src=src.replace(a,b)
 }
 if(variant.startsWith('cross'))change('Number(rotate)','Number(!rotate)')
 if(variant==='anchor')change('if(p.d4)team=line(p,stage,team,attempt)',`
   if(!attempt&&stage>=13){
    const fixed=order(p,false,0)[0]
    team=[fixed,...team.filter(id=>id!==fixed)].slice(0,3)
   }
   if(p.d4)team=line(p,stage,team,attempt)`)
 if(['solo','attack'].includes(variant))change('decision(m,s,style,crystal',`decision(m,s,h.turn>=25&&h.team.filter(t=>t.hp>0).length===1?'${variant==='solo'?'expert':'attacker'}':style,crystal`)
 if(variant==='retry')change("  if(s.heroes.turn>120",`
  if(s.heroes.turn>=25&&s.heroes.team.filter(t=>t.hp>0).length===1){
   stats.abandoned=true
   s.outcome='loss'
   break
  }
  if(s.heroes.turn>120`)
 loaded=true
 return {...r,source:src}
}})
const policy=['crossR','anchor'].includes(variant)?'rotate':'steady'
process.argv.splice(2,Infinity,policy,offset,...(only?[only]:[]))
await import('./b10-run.mjs')
assert(loaded)
