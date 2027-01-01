// Isolated sensitivity trial. No write to campaign rules or client.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const [name,policy,offset,only]=process.argv.slice(2)
const variants={
 home2:{hp:95,force:90,rate:.8,redirect:.8,pace:0,aid:6,regen:2},
 extra2:{hp:103,force:105,rate:1.15,redirect:1,pace:1,aid:2,regen:0},
 home:{hp:90,force:85,rate:.8,redirect:.8,pace:0,aid:6,regen:2},
 day:{hp:100,force:100,rate:1,redirect:1,pace:0,aid:4,regen:0},
 extra:{hp:105,force:110,rate:1.15,redirect:1,pace:1,aid:2,regen:0}
}
assert(Object.hasOwn(variants,name))
const d=variants[name],hp=n=>Math.round(n*d.hp/100)
const base=new URL('../',import.meta.url).href
const changed=new Set()
registerHooks({load(url,ctx,next){
 const r=next(url,ctx)
 if(!url.startsWith(base))return r
 const file=url.slice(base.length)
 let src=r.source.toString()
 function patch(a,b){assert.equal(src.split(a).length,2,a);src=src.replace(a,b)}
 if(/^b4\/(hydra|keeper|inbox|dashboard|query|sas|meeting|auditor|hallucination)\.mjs$/.test(file)){
  src=src.replace(/maxHp: (\d+)/,(_,n)=>'maxHp: '+hp(+n))
 }else if(file==='b8-campaign/prototypes.mjs'){
  src=src.replace(/export const draft=.*/,s=>s.replace(/\d+/g,n=>hp(+n)))
 }else if(['b8-campaign/replicator.mjs','b8-campaign/personality.mjs'].includes(file)){
  src=src.replaceAll('Math.min(170,','Math.min('+hp(170)+',')
  if(file.endsWith('personality.mjs'))patch('   const eligible=pool',`   if(chance<1)chance=Math.min(1,chance*${d.rate})
   const eligible=pool`)
 }else if(file==='b8-campaign/campaign15.mjs'){
  patch('return stage===2&&trial?.relief&&out?.forces?', 'const priced=stage===2&&trial?.relief&&out?.forces?')
  patch(':out\n  }',`:out
   return !priced?.forces?priced:{...priced,forces:priced.forces.map(n=>Math.round(n*${d.force}/100))}
  }`)
  patch('bonus(mode,stage,s.heroes.turn)','bonus(mode,stage,s.heroes.turn+'+d.pace+')')
  patch('mix(seed+turn)/2**32','mix(seed+turn)/2**32/'+d.redirect)
  patch('hp[id].hp+4','hp[id].hp+'+d.aid)
  patch('finish(s,240,','finish(s,'+hp(240)+',')
  patch('   p.slots=gear.slots;',`   if(${d.regen})for(const id of team){
    const t=p.hp[id]
    if(!t.down)t.hp=Math.min(combatVitals(p.hp).maxHp[id],t.hp+${d.regen})
   }
   p.slots=gear.slots;`)
 }else if(file==='b8-campaign/architect-last.mjs'){
  patch('x?force:0','x?Math.round(force*'+d.force+'/100):0')
 }else return r
 changed.add(file)
 return {...r,source:src}
}})
process.argv.splice(2,Infinity,policy,offset,...(only?[only]:[]))
await import('./b10-run.mjs')
assert.equal(changed.size,14)
