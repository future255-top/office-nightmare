import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {empty,install,fresh} from './campaign.mjs'
import {memory} from './storage.mjs'
import {pack,unpack,importInto} from './transfer.mjs'
import {commit} from './profile.mjs'
import {submit} from './autosave.mjs'
import {preview,restorePoint} from './recovery.mjs'
import {delivery,deliver} from './delivery.mjs'

const bridge={...delivery,kitchen:x=>x==='test-room',reopen:x=>x}
const cmd=(id,expected,kind='scene')=>({id,expected,kind,confirmed:true,run:'stress',slot:1,time:expected})
const state=fresh('stress','Pracovný deň',['elixir','oracle','hex','aurora','volt','nexus','nox'])
const root=install(empty(),1,state)
root.profile=commit(root.profile,{type:'attach',mode:'campaign',key:'test-start',run:'stress',slot:1,
 stage:3,difficulty:state.difficulty,lowest:state.lowest}).profile
const writable=memory(root)
await submit(writable,cmd('left',0,'leave'),s=>{
 s.chapter=3;s.kitchen='test-room'
 return {state:s}
},bridge)
const start=await writable.read()
start.slots[0].previous=structuredClone(start.slots[0].current)
const stats={transitions:0,decisions:0,imports:0,returns:0,delivered:0,reloads:0,
 faults:{read:0,before:0,staged:0,after:0},maxBytes:0}
const tick=s=>{s.playedMs++;return {state:s}}
const t0=performance.now()
for(let batch=0;batch<125;batch++){
 let db=memory(start),revision=1
 for(let i=0;i<80;i++){
   const k=batch*80+i,op=(batch+i)%10
   const c=cmd('op'+k,revision)
   if(op===0||op===1){
     const before=await db.read(),text=pack(before)
     stats.maxBytes=Math.max(stats.maxBytes,Buffer.byteLength(text))
     const got=await importInto(db,revision,text,bridge)
     assert.deepEqual(got.slots,before.slots)
     stats.imports++
   }else if(op===2||op===3){
     const plan=preview(await db.read(),1,op===2?'previous':'kitchen',bridge)
     await restorePoint(db,plan,{id:c.id,time:k,confirm:true},bridge)
     stats.returns++
   }else if(op===4){
     const e={key:'guide/'+k,type:'guide',mode:'campaign',inBattle:true}
     await submit(db,c,state=>({state,events:[e,e]}),bridge)
     revision++
     const ix=(await db.read()).slots[0].offset+1
     db.failOnce('staged')
     await assert.rejects(deliver(db,1,'stress',ix),/FAULT_staged/)
     stats.faults.staged++
     await deliver(db,1,'stress',ix)
     assert.ok((await deliver(db,1,'stress',ix)).duplicate)
     stats.delivered++
   }else{
     const fault=['read','before','staged','after',null][op-5]
     if(fault){
       db.failOnce(fault)
       await assert.rejects(submit(db,c,tick,bridge),new RegExp('FAULT_'+fault))
       stats.faults[fault]++
     }
     const answer=await submit(db,c,tick,bridge)
     assert.equal(answer.duplicate,fault==='after')
     stats.decisions++
   }
   revision++
   const saved=await db.read()
   assert.equal(saved.revision,revision)
   if(i%8===7){
     const copy=unpack(empty(),pack(saved),bridge)
     assert.deepEqual(copy.slots,saved.slots)
     assert.deepEqual(copy.profile,saved.profile)
     copy.revision=revision
     db=memory(copy)
     stats.reloads++
   }
   stats.transitions++
 }
 const saved=await db.read()
 assert.equal(saved.slots[0].current.playedMs,40)
 assert.equal(saved.slots[0].offset,8)
 assert.equal(saved.profile.achievements.length,1)
}
stats.elapsedMs=Math.round(performance.now()-t0)
function measure(fn){
 const samples=[]
 for(let i=0;i<23;i++){
   const before=performance.now()
   fn()
   if(i>=2)samples.push(performance.now()-before)
 }
 samples.sort((a,b)=>a-b)
 return {median:+samples[10].toFixed(3),p95:+samples[19].toFixed(3)}
}
const history=[]
const large=structuredClone(start)
for(let i=0;i<=1000;i++){
 if([0,100,500,1000].includes(i)){
   const text=pack(large)
   history.push({events:i,bytes:Buffer.byteLength(text),packMs:measure(()=>pack(large)),
     restoreMs:measure(()=>unpack(empty(),text,bridge))})
 }
 if(i<1000){
   large.profile=commit(large.profile,{key:'g/'+i,mode:'campaign',type:'guide',inBattle:true}).profile
   large.slots[0].receipts.push({id:'s'+i,kind:'scene',claim:null})
 }
}
console.log(JSON.stringify({runtime:process.version,adapter:'memory',stats,history},null,2))
