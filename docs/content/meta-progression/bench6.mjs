import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {deps} from './sources5.mjs'
import {ledger5} from './ledger5.mjs'
import {load,state,command,memory,path,save} from './meeting6.mjs'
import {validateState} from './campaign.mjs'
const now=()=>performance.now()
const report={node:process.version,n:30,storage:'ON/1 memory',cases:{}}
async function run(root,reuse){
 const api=ledger5(deps,{reuse}),db=memory(root)
 const s=state(root)
 let t=now()
 validateState(s,api.codecs)
 const validate=now()-t
 t=now()
 const checked=deps.P.readSave({getItem:k=>k===deps.P.checkpoint?JSON.stringify(path(root)):null})
 const replay=now()-t
 assert.equal(checked.phase,path(root).phase)
 t=now()
 const serialized=JSON.stringify(root)
 const stringify=now()-t
 const mirror=memory(root)
 const sample={...root,revision:root.revision+1}
 t=now()
 await mirror.cas(root.revision,sample)
 const transaction=now()-t
 t=now()
 api.restore(s,root.revision)
 const restore=now()-t
 t=now()
 const ticket=await api.preview(db,1)
 const preview=now()-t
 t=now()
 const out=await api.confirm(db,command(root),ticket,true)
 const confirm=now()-t
 return {stats:{bytes:Buffer.byteLength(serialized),validate,replay,stringify,transaction,restore,preview,confirm,returnMs:preview+confirm,total:restore+preview+confirm},
  result:{plan:ticket.plan,out,root:await db.read()}}
}
function summary(list){
 return Object.fromEntries(Object.keys(list[0]).map(k=>{
   const a=list.map(x=>x[k]).sort((a,b)=>a-b)
   return [k,{median:+((a[14]+a[15])/2).toFixed(3),p95:+a[28].toFixed(3)}]
 }))
}
for(const phase of ['free6','free7','meetingDone']){
 const root=load(phase+'0'),before=[],after=[]
 for(let i=-1;i<30;i++){
   const x=await run(root,i%2===0),y=await run(root,i%2!==0)
   assert.deepEqual(x.result,y.result)
   if(i<0)continue
   before.push((i%2===0?y:x).stats)
   after.push((i%2===0?x:y).stats)
 }
 const pair={before:summary(before),after:summary(after)}
 report.cases[phase]=pair
 console.log(phase,pair.before.returnMs,pair.after.returnMs)
 save('perf6',report)
}
