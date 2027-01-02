import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'
import {api,command,load,memory,state,path,P,pick} from './meeting6.mjs'
const initial=load('free71'),action=pick(P.meetingRewards(path(initial))[0])
const samples={read:[],restore:[],write:[]}
for(let n=0;n<30;n++){
 const db=memory(initial),start=performance.now(),r=await db.read(),a=performance.now()
 const p=api.restore(state(r)),b=performance.now()
 const out=await api.step(db,command(r),action),end=performance.now()
 assert.equal(p.phase,'free7')
 assert.equal(out.phase,'meetingDone')
 for(const [key,val] of Object.entries({read:a-start,restore:b-a,write:end-b}))samples[key].push(val)
}
for(const [k,v] of Object.entries(samples)){
 v.sort((a,b)=>a-b)
 console.log(k,(v[14]+v[15])/2,v[28])
}
