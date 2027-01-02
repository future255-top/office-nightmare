import {performance} from 'node:perf_hooks'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {ledger5} from './ledger5.mjs'
import {full,firewallLines,auditorLines} from './route7.mjs'
import {state,path,command,load,save,memory,P} from './meeting6.mjs'
import {empty} from './campaign.mjs'
import {pack,unpack,importInto} from './transfer.mjs'
const now=()=>performance.now()
const n=20,stats={node:process.version,n,unit:'ms',storage:'memory',cases:{}}
const original=await import(pathToFileURL(resolve(process.env.ON_MP79,'docs/content/meta-progression/ledger5.mjs')))
function summary(rows){
 return Object.fromEntries(Object.keys(rows[0]).map(k=>{
  const v=rows.map(r=>r[k]).sort((a,b)=>a-b)
  return [k,{median:+((v[9]+v[10])/2).toFixed(3),p95:+v[18].toFixed(3)}]
 }))
}
async function measure(newApi,r,prev,a){
 const db=memory(r),stage=memory(prev)
 const t=now(),x=await db.read(),u=now(),first=newApi.restore(state(x),x.revision),v=now()
 const y=await db.read(),w=now(),again=newApi.restore(state(y),y.revision),z=now()
 const restored=newApi.restore(state(x)),end=now()
 assert.deepEqual(first,again)
 assert.deepEqual(first,restored)
 let io=0
 const wrapped={}
 for(const fn of ['read','cas'])wrapped[fn]=async(...args)=>{
   const start=now(),out=await stage[fn](...args)
   io+=now()-start
   return out
 }
 const b=now()
 await newApi.step(wrapped,command(prev),a)
 const elapsed=now()-b
 const result=await stage.read()
 assert.deepEqual(path(result),path(r))
 return {values:{read:u-t,firstModel:v-u,readAgain:w-v,repeatModel:z-w,restore:end-z,
   confirm:elapsed,confirmIO:io,confirmModel:elapsed-io},result}
}
const trials=[
 ['base70','free70',['commitMeetingReward',P.meetingRewards(path(load('free70'))).find(c=>c.branch==='B')]],
 ['firewallDone0','prize80',['commitFirewallReward',P.firewallRewards(path(load('prize80')))[0]]],
 ['auditorDone0','step9-0-'+(auditorLines[0].line.length-1),['commitAuditor',auditorLines[0].line.at(-1)]]]
const reader=ledger5(full)
for(const [name,prior,a] of trials){
 const r=load(name),prev=load(prior),raw=pack(r),current=[],old=[]
 const cold=now(),proof=unpack(empty(),raw,reader.codecs),initialImport=now()-cold
 assert.deepEqual(proof.slots,r.slots)
 console.log('validated',name,initialImport)
 for(let i=0;i<n;i++){
   const paired=name==='base70'
   let reference
   if(paired&&i%2)reference=await measure(original.ledger5(full),r,prev,a)
   const {values,result}=await measure(ledger5(full),r,prev,a)
   if(paired){
     reference??=await measure(original.ledger5(full),r,prev,a)
     assert.deepEqual(result,reference.result)
     old.push(reference.values)
   }
   const db=memory(),timed={}
   let io=0
   for(const fn of ['read','cas'])timed[fn]=async(...args)=>{
     const start=now(),out=await db[fn](...args)
     io+=now()-start
     return out
   }
   const t=now(),copy=await importInto(timed,0,raw,reader.codecs),dt=now()-t
   assert.deepEqual(copy,{...proof,revision:1})
   assert.deepEqual(await db.read(),copy)
   current.push({...values,repeatImport:dt,importModel:dt-io,importIO:io})
 }
 stats.cases[name]={rootBytes:Buffer.byteLength(JSON.stringify(r)),exportBytes:Buffer.byteLength(raw),
   initialImport,now:summary(current),mp79:old.length?summary(old):null}
 console.log(name,stats.cases[name].now.confirm)
 save('perf7',stats)
}
