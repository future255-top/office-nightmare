// Explicit isolated opt-in. Baseline D5 always keeps the original rules.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const target=new URL('./campaign15.mjs',import.meta.url).href
let loaded=false
registerHooks({load(url,ctx,next){
 const r=next(url,ctx)
 if(url!==target)return r
 const src=r.source.toString(),a='5:4,2,m,trace)'
 assert.equal(src.split(a).length,2)
 loaded=true
 return {...r,source:src.replace(a,'5:4,2,m,trace,true)')}
}})
await import('./b10-run.mjs')
assert(loaded)
