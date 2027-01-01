import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const target=new URL('./campaign15.mjs',import.meta.url).href
registerHooks({load(url,ctx,next){
 const r=next(url,ctx)
 if(url!==target)return r
 const src=r.source.toString(),a=' const c=skill.count'
 assert.equal(src.split(a).length,2)
 return {...r,source:src.replace(a,a+'; stats.comboLog=[...c.used]')}
}})
await import('./b10-run.mjs')
