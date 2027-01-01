// Standalone executable checks, run only against the pinned simulation copy.
import {registerHooks} from 'node:module'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {bench} from './bench.mjs'
const root=process.argv[2],base=pathToFileURL(resolve(root,'docs/simulations/b8-campaign')+'/').href
const records={}
let stage
function watch(value,label){
 if(!value||typeof value!=='object')return value
 return new Proxy(value,{get(obj,k,receiver){
  if(typeof k==='string'&&!/^\d+$/.test(k)){
   if(['hand','pile','discard','deck','rng','future','nextDraw','openingHand','strategy','seed'].includes(k))
    throw Error('Forbidden read: '+label+'.'+k)
   if(!Array.isArray(obj)&&!label.startsWith('probe'))records[stage].fields.add(label+'.'+k)
  }
  const v=Reflect.get(obj,k,receiver)
  return watch(v,Array.isArray(obj)?label:label+'.'+String(k))
 }})
}
globalThis.__bdVisibility={
 begin(id,a,s,p,repeated){
  stage=id
  const report=records[id]??={starts:0,priced:0,aimed:0,fields:new Set()}
  report.starts++
  a.begin(watch(s,'s'),watch(p,'plan'),repeated)
 },
 aim(fn,rank,team,plan,prior,roll,mild){
  assert.equal(rank,stage===1?1:stage<=4?2:stage<14?3:4)
  records[stage].aimed++
  return fn(rank,watch(team,'team'),watch(plan,'aim'),watch(prior,'prior'),roll,mild)
 },
 price(a,s,p){
  records[stage].priced++
  return a.change(watch(s,'s'),p)
 }
}
registerHooks({load(url,ctx,next){
 const out=next(url,ctx)
 if(url!==base+'campaign15.mjs')return out
 let src=out.source.toString()
 for(const [a,b] of [
  ['actor.begin(s,original.intent(s),','globalThis.__bdVisibility.begin(stage,actor,s,original.intent(s),'],
  ['actor.change(s,plan)','globalThis.__bdVisibility.price(actor,s,plan)'],
  ['target=aim(rank,h.team','target=globalThis.__bdVisibility.aim(aim,rank,h.team']
 ]){
  assert.equal(src.split(a).length,2)
  src=src.replace(a,b)
 }
 return {...out,source:src}
}})
const b=await bench(root)
const {aim}=await import(base+'novice.mjs')
const team=[20,31,26].map(hp=>({hp,max:36}))
const test=(rank,prior={},roll=.32,mild=false,spread=false)=>
 aim(rank,team,{target:[0],forces:[10,0,0],spread},prior,roll,mild)
assert.equal(test(1,{},0),null)
assert.equal(test(2),null)
assert.equal(test(2,{blocked:true}),1)
assert.equal(test(2,{follow:2},.8),null)
for(const level of [3,4]){
 assert.equal(test(level,{follow:2},.99),2)
 assert.equal(test(level,{cool:true},0),null)
 assert.equal(test(level,{},.26,true),null)
 assert.equal(test(level,{blocked:true},.38,true),1)
 assert.equal(test(level,{},0,false,true),null)
}
for(const i of [1,13])for(const j of [0,2])b.run(i,j)
assert.equal(Object.keys(records).length,15)
for(const key of ['hand','pile','rng','nextDraw','future','deck'])assert.throws(()=>watch({heroes:{}},'probe').heroes[key],/Forbidden/)
for(const v of Object.values(records)){
 assert.ok(v.starts&&v.priced&&v.aimed)
 v.fields=[...v.fields].sort()
}
console.log(JSON.stringify(records,null,1))
