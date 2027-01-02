import {performance} from 'node:perf_hooks'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {ledger5} from './ledger5.mjs'
import {pack,importInto} from './transfer.mjs'
import {full} from './route7.mjs'
import {load,memory,save} from './meeting6.mjs'
const older=name=>import(pathToFileURL(resolve(process.env.ON_MP79,'docs/content/meta-progression',name+'.mjs')))
const oldApi=(await older('ledger5')).ledger5(full)
const old=(await older('transfer')).importInto
const r=load('base70'),raw=pack(r)
assert.equal(raw,(await older('transfer')).pack(r))
const samples={MP79:[],MP92:[]},apis={MP79:oldApi,MP92:ledger5(full)}
for(let i=-1;i<20;i++){
 for(const k of i%2===0?['MP79','MP92']:['MP92','MP79']){
   const db=memory(),fn=k==='MP79'?old:importInto
   const t=performance.now()
   const result=await fn(db,0,raw,apis[k].codecs)
   const elapsed=performance.now()-t
   assert.deepEqual(result,{...r,revision:1})
   assert.deepEqual(await db.read(),result)
   if(i>=0)samples[k].push(elapsed)
 }
}
const report={node:process.version,label:'base70 full import with verified history',n:20,unit:'ms'}
for(const [k,v] of Object.entries(samples)){
 v.sort((a,b)=>a-b)
 report[k]={median:+((v[9]+v[10])/2).toFixed(3),p95:+v[18].toFixed(3)}
}
save('pair7',report)
console.log(report)
