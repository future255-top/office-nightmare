// Seeded failure schedule. Same prepared root means the entire command, time,
// optional content, queues and receipts, not an isolated counter.
import assert from 'node:assert/strict'
import {api,P,state,load,path,memory,cloneJSON,command,meetingLines,at,act,play,pick,open,save} from './meeting6.mjs'
import {clock} from './clock5.mjs'
import {drain} from './delivery.mjs'
const seed=6072027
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
 assert.ok(full.slots[slot-1].receipts.filter(r=>r.claim==='stage7').length<=1)
 api.restore(state(full,slot))
 cases.push({name,root,apply,full,slot,c})
}
await add('entry',load('room20'),open)
await add('move',load('locked0'),play(meetingLines[0].line[0]))
const loser=at('locked',1)
let prev
while(P.currentMeeting(path(await loser.read())).battle.outcome==='active'){
 prev=await loser.read()
 await act(loser,play(['end']))
}
await add('loss',prev,play(['end']))
await add('retry',await loser.read(),play(['retry',P.currentMeeting(path(await loser.read())).choice.team,{},'energy']))
await add('rescue',load('last2'),play(meetingLines[2].line.at(-1)))
const base=load('free70'),all=P.meetingRewards(path(base))
for(const tag of ['II','A','B'])await add('choice-'+tag,base,pick(all.find(c=>(c.branch??c.tier)===tag)))
await add('before-choice',load('free71'),null)
await add('after-choice',load('three6'),null,2)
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
       await assert.rejects(api.step(boot,{...c,id:'late'},play(['end'])),/STALE/)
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
   const j=index(all.length),k=(j+1+index(all.length-1))%all.length
   context={i,j,k}
   const db=memory(base)
   const results=await Promise.allSettled([j,k].map(n=>api.step(db,command(base,1,'race-'+i+'-'+n),pick(all[n]))))
   const winner=results.findIndex(r=>r.status==='fulfilled')
   assert.equal(results.filter(r=>r.status==='fulfilled').length,1)
   assert.equal(results[1-winner].reason.message,'STALE')
   const saved=await db.read(),{text,...identity}=all[[j,k][winner]]
   assert.deepEqual(P.meetingClaim(path(saved)).confirmed,identity)
   assert.equal(saved.slots[0].receipts.filter(r=>r.claim==='stage7').length,1)
   assert.equal(saved.revision,base.revision+1)
   report.conflicts++
 }
 assert.equal(report.pathFaults+report.preparedFaults,10000)
 assert.equal(report.conflicts,100)
 console.log('conflicts',report.conflicts)
}catch(e){
 report.counterexample={seed,...context,error:e.message.slice(0,200)}
 throw e
}finally{save('faults6',report)}
