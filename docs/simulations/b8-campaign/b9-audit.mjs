// Node 24. Instrument only the committed move, never the planner's candidate moves.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const target=new URL('./campaign15.mjs',import.meta.url).href
let loaded=false
registerHooks({load(url,ctx,next){
 const r=next(url,ctx)
 if(url!==target)return r
 const src=r.source.toString(), anchor='  const step=skill.play(s,move)'
 assert.equal(src.split(anchor).length,2)
 loaded=true
 return {...r,source:src.replace(anchor,`
  const auditPlan=k==='end'?structuredClone(m.intent(s)):null
  ${anchor}
  if(auditPlan&&step.result.strike){
   const z=step.result.strike
   ;(stats.audit??=[]).push({
    turn:h.turn,preview:auditPlan.forces,hit:z.forces,blocked:step.result.blocked,
    prediction:test,repeat:repeat!==null,miss:actor.current.miss,
    id:actor.current.id||actor.current.base
   })
  }`)}
}})
await import('./d4-run.mjs')
assert(loaded)
