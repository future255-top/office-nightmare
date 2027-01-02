// MP67. Run this with the MP66 ledger before changing its supported phases.
import {api,memory,load,path,command,state} from './exercise5.mjs'
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
const root=load('free60'),rows=[]
for(let i=-1;i<30;i++){
 const db=memory(root)
 const start=performance.now()
 const valid=api.restore(state(root))
 const middle=performance.now()
 assert.equal(valid.phase,'free6')
 const plan=await api.preview(db,1)
 await api.confirm(db,command(root),plan,true)
 const end=performance.now()
 assert.equal(path(await db.read()).phase,'room')
 if(i>=0)rows.push([middle-start,end-middle])
}
const times=rows[0].map((_,i)=>rows.map(r=>r[i]).sort((a,b)=>a-b))
console.log(JSON.stringify({version:process.version,n:rows.length,ms:['restore','return'].map((name,i)=>({name,median:times[i][14],p95:times[i][28]}))}))
