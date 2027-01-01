import assert from 'node:assert/strict'
import {Worker,isMainThread,parentPort} from 'node:worker_threads'
import {writeFileSync} from 'node:fs'
import {empty,mandatory} from './campaign.mjs'
import {commit,exportProfile,importProfile} from './profile.mjs'
import {memory} from './storage.mjs'
import {pack,unpack,importInto} from './transfer.mjs'
import {expand} from './compact3.mjs'
import {compressProfile} from './cold-worker4.mjs'
import {bosses,difficulties} from './catalog.mjs'
import {fullHP} from './battle.mjs'
import {defaultDeck} from './archive.mjs'
const now=()=>performance.now()
async function timed(fn){
 const t=now(),value=await fn()
 return [value,+(now()-t).toFixed(3)]
}
if(!isMainThread){
 parentPort.on('message',async root=>{
   const x=await compressProfile(root)
   parentPort.postMessage(x,[x.data.buffer])
 })
}else{
 const worker=new Worker(new URL(import.meta.url))
 const zip=root=>new Promise((ok,no)=>{
   worker.once('message',ok)
   worker.once('error',no)
   worker.postMessage(root)
 })
 const db=memory(),root=empty(),segments=[],samples=[]
 let ms=0,bytesWritten=0,deltaBytes=0,tail=0
 const bytes=x=>Buffer.byteLength(x)
 async function push(e){
   const revision=root.revision++
   root.profile=commit(root.profile,e).profile
   const t=now()
   await db.cas(revision,root)
   ms+=now()-t
   bytesWritten+=bytes(pack(root))
 }
 try{
   for(let i=1;i<=40;i++){
     const run='bench'+i,slot=(i-1)%3+1,difficulty=difficulties[slot-1]
     const common={run,slot,mode:'campaign'}
     await push({...common,type:'start',key:run,difficulty})
     for(let j=0;j<20;j++){
       if(j===15)await push({...common,key:run+'/ending',type:'ending',repeats:6})
       const b=bosses[j%15],team=['chronos','aegis',mandatory[b.stage]??'ember']
       const setup={team,boss:b.id,difficulty,deck:defaultDeck(team)}
       const hp=fullHP(team),attempt=run+'b'+j
       const result={outcome:'win',turns:5,start:hp,hp,energy:[5,5,5,5,5],plays:[],ults:[],combos:[],healing:0,penalties:0,finish:'other',breaks:[]}
       await push({...common,mode:j<15?'campaign':'free',type:'battle',key:attempt,attempt,setup,result})
     }
     const [chunk,deltaMs]=await timed(()=>JSON.stringify(root.profile.log.slice(tail)))
     segments.push(chunk)
     deltaBytes+=bytes(chunk)
     tail=root.profile.log.length
     if(![1,10,20,40].includes(i))continue
     const [raw,rawMs]=await timed(()=>JSON.stringify(root))
     const [full,serializeMs]=await timed(()=>pack(root))
     const [log,logMs]=await timed(()=>exportProfile(root.profile))
     const [restored,restoreMs]=await timed(()=>unpack(empty(),full))
     const [imported,importMs]=await timed(()=>importInto(memory(),0,full))
     const [profile,replayMs]=await timed(()=>importProfile(log))
     const [copy,deltaReplayMs]=await timed(()=>importProfile(exportProfile({version:2,log:segments.flatMap(x=>JSON.parse(x))})))
     assert.deepEqual(restored.profile,root.profile)
     assert.deepEqual(imported.profile,root.profile)
     assert.deepEqual(profile,copy)
     const [z,workerMs]=await timed(()=>zip(root))
     const [unzipped,unzipMs]=await timed(()=>expand(z.data))
     assert.deepEqual(unzipped,root)
     for(const p of [profile,copy,unzipped.profile]){
       for(const event of [p.log[0],p.log.at(-1)])assert.ok(commit(p,event).duplicate)
     }
     samples.push({campaigns:i,events:tail,writes:root.revision,casTotalMs:+ms.toFixed(2),bytesWritten,
       rawBytes:bytes(raw),rawMs,fullBytes:bytes(full),serializeMs,restoreMs,importMs,
       profileBytes:bytes(log),logMs,replayMs,deltaBytes,deltaWrites:segments.length,deltaMs,deltaReplayMs,
       gzipBytes:z.data.byteLength,workerMs,unzipMs,heapBytes:process.memoryUsage().heapUsed})
   }
 }finally{await worker.terminate()}
 const results={runtime:process.version,store:'Node memory, synthetic battles, one root CAS per event',samples}
 if(process.argv.includes('--record'))writeFileSync('performance4.json',JSON.stringify(results,null,2)+'\n')
 console.log(samples.at(-1))
}
