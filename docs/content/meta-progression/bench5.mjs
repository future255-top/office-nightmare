import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {performance} from 'node:perf_hooks'
import {api,state,path,memory,command,actions,load,save,file} from './exercise5.mjs'
import {pack} from './transfer.mjs'
async function sample(i){
 const cold=readFileSync(file('free6'+i),'utf8')
 // Fresh Node process for every observation. Startup and file I/O excluded.
 let t=performance.now()
 const root=JSON.parse(cold)
 assert.equal(api.restore(state(root)).phase,'free6')
 const restoreMs=performance.now()-t
 t=performance.now()
 const data=pack(root)
 const exportMs=performance.now()-t
 const db=memory(root)
 t=performance.now()
 const plan=await api.preview(db,1)
 await api.confirm(db,command(root),plan,true)
 const returnMs=performance.now()-t
 assert.equal(path(await db.read()).phase,'room')
 const origin=load('inboxOpening'+i),battle=memory(origin),move=actions(i,3)[0]
 t=performance.now()
 await api.step(battle,command(origin),move)
 const stepMs=performance.now()-t
 return {stepMs,restoreMs,exportMs,returnMs,bytes:Buffer.byteLength(cold),exportBytes:Buffer.byteLength(data)}
}
if(process.argv[2]==='--sample'){
 console.log(JSON.stringify(await sample(Number(process.argv[3]))))
}else{
 const samples=[]
 for(let j=0;j<21;j++){
   const input=execFileSync(process.execPath,[process.argv[1],'--sample',j%3],{encoding:'utf8'})
   samples.push(JSON.parse(input))
 }
 const report={node:process.version,platform:process.platform,storage:'ON/1 memory',n:samples.length,metrics:{}}
 for(const k of Object.keys(samples[0])){
   const ordered=samples.map(s=>s[k]).sort((a,b)=>a-b)
   const q=p=>Number(ordered[Math.ceil(ordered.length*p)-1].toFixed(3))
   report.metrics[k]={median:q(.5),p95:q(.95)}
 }
 save('bench',report)
 console.log(report)
 if(process.argv.includes('--record'))writeFileSync('performance5.json',JSON.stringify(report,null,2)+'\n')
}
