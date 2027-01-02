// Seeded failure schedule. Same prepared root means the entire command, time,
// optional content, queues and receipts, not an isolated counter.
import assert from 'node:assert/strict'
import {api,firewallLines,auditorLines} from './route7.mjs'
import {P,state,load,path,memory,cloneJSON,command,meetingLines,at,act,play,pick,open,save} from './meeting6.mjs'
import {clock} from './clock5.mjs'
import {drain} from './delivery.mjs'
const seed=7072027
let random=seed
const index=n=>((random=Math.imul(random,1664525)+1013904223>>>0)%n)
const points=['read','before','checked','staged','after']
const report={seed,storage:'ON/1 memory',points,operations:[],pathFaults:0,preparedFaults:0,conflicts:0,counterexample:null}
const cases=[]
async function add(name,source,action,slot=1){
 const db=memory(source),cmd=command(source,slot)
 await clock(db,{...cmd,type:'resume',tick:10,session:'fault'})
 const root=await db.read(),c={...command(root,slot),session:'fault',tick:110}
 const apply=async d=>action?api.step(d,c,action):api.confirm(d,c,await api.preview(d,slot),true)
 await apply(db)
 const full=await db.read()
 assert.equal(full.revision,root.revision+1)
 assert.equal(state(full,slot).playedMs,state(root,slot).playedMs+100)
 for(let i=1;i<=3;i++)if(i!==slot)assert.deepEqual(full.slots[i-1],root.slots[i-1])
 assert.ok(full.slots[slot-1].receipts.filter(r=>r.claim==='stage8').length<=1)
 api.restore(state(full,slot))
 cases.push({name,root,apply,full,slot,c})
}
const fw=firewallLines[0],au=auditorLines[0],hex=au.line.findIndex(m=>m[1]==='hex')
const prize=load('prize80'),choices=P.firewallRewards(path(prize)),court=load('step9-0-'+hex)
const pay=c=>['commitFirewallReward',c]
await add('8/entry',load('base70'),['confirmFirewall',fw.team,{}])
await add('8/action',load('step8-0-0'),['commitFirewall',fw.line[0]])
await add('8/win',load('step8-0-'+(fw.line.length-1)),['commitFirewall',fw.line.at(-1)])
await add('8/reward',prize,pay(choices[0]))
await add('8/return',load('firewallDone0'),null)
await add('9/entry',load('firewallDone0'),['confirmAuditor',au.team,{}])
await add('9/objection',court,['commitAuditor',['end','hex']])
await add('9/ordinary',court,['commitAuditor',['end']])
await add('9/win',load('step9-0-'+(au.line.length-1)),['commitAuditor',au.line.at(-1)])
await add('9/return',load('auditorDone0'),null)
let context
try{
 for(const {name,root,apply,full,slot,c} of cases){
   const counts={}
   const schedule=Array.from({length:1000},(_,i)=>points[i%points.length])
   while(schedule.length){
     const idx=index(schedule.length),point=schedule[idx]
     schedule[idx]=schedule.at(-1);schedule.pop()
     context={name,point,offset:999-schedule.length}
     const db=memory(root)
     db.failOnce(point)
     const first=!counts[point]
     const write=first?apply(db):(async()=>{const r=await db.read();await db.cas(r.revision,full)})()
     await assert.rejects(write,{message:'FAULT_'+point})
     const restored=await db.read()
     assert.deepEqual(restored,point==='after'?full:root)
     if(first){
       report.pathFaults++
       const boot=memory(cloneJSON(restored))
       if(point!=='after')await apply(boot)
       assert.deepEqual(await boot.read(),full)
       await assert.rejects(api.step(boot,{...c,id:'late'},['commitFirewall',['end']]),/STALE/)
       assert.deepEqual(await boot.read(),full)
       await drain(boot,slot,c.run)
       const once=await boot.read()
       await drain(boot,slot,c.run)
       assert.deepEqual(await boot.read(),once)
     }else report.preparedFaults++
     counts[point]=(counts[point]??0)+1
   }
   report.operations.push({name,slot,counts})
   console.log(name,report.pathFaults+report.preparedFaults)
 }
 for(let i=0;i<100;i++){
   const j=index(choices.length),k=(j+1+index(choices.length-1))%choices.length
   const audit=i%2,root=audit?court:prize,db=memory(root)
   const acts=audit?[['commitAuditor',['end']],['commitAuditor',['end','hex']]]:[pay(choices[j]),pay(choices[k])]
   if(index(2))acts.reverse()
   context={i,acts}
   const results=await Promise.allSettled(acts.map((a,n)=>api.step(db,command(root,1,'race-'+i+'-'+n),a)))
   const winner=results.findIndex(r=>r.status==='fulfilled')
   assert.equal(results.filter(r=>r.status==='fulfilled').length,1)
   assert.equal(results[1-winner].reason.message,'STALE')
   const saved=await db.read()
   if(audit){
     assert.equal(P.currentAuditor(path(saved)).battle.hexUsed,acts[winner][1].length===2)
     assert.deepEqual(path(saved),path(cases[acts[winner][1].length===2?6:7].full))
   }else{
     const {text,...identity}=acts[winner][1]
     assert.deepEqual(P.firewallClaim(path(saved)).confirmed,identity)
   }
   assert.equal(saved.slots[0].receipts.filter(r=>r.claim==='stage8').length,1)
   assert.equal(saved.revision,root.revision+1)
   report.conflicts++
 }
 assert.equal(report.pathFaults+report.preparedFaults,10000)
 assert.equal(report.conflicts,100)
 console.log('conflicts',report.conflicts)
}catch(e){
 report.counterexample={seed,...context,error:e.message.slice(0,200)}
 throw e
}finally{save('faults7',report)}
