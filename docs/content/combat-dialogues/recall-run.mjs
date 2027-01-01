import {bench} from './bench.mjs'
import {cohort} from './cohort.mjs'
import {hint} from './recall.mjs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const [root,folder]=process.argv.slice(2)
const b=await bench(root)
const {greeting}=await import(pathToFileURL(resolve(root,'docs/simulations/b8-campaign/novice.mjs')))
const result={}
for(const boss of ['hallucination','architect']){
 const out=result[boss]={matches:0,previousBlock:0,identical:0,lines:{none:0,recognise:0,block:0},mentions:0}
 for(const run of cohort(folder)){
  for(const [i,r] of run.rows.entries()){
   if(r.boss!==boss||r.attempt===1||out.matches>=24)continue
   const args=run.inputs()[i],previous=args[8]
   const now={campaignId:run.id,battleId:i,boss,attempt:r.attempt}
   const last={...now,battleId:i-1,attempt:r.attempt-1,blocked:previous.blocked}
   out.matches++
   out.previousBlock+=Number(last.blocked)
   const {stage,attempt,...expected}=r
   for(const mode of ['none','recognise','block']){
    args[8]=hint(mode,now,last)
    const text=greeting(boss==='architect'?10:9,args[8])
    if(text)out.lines[mode]++
    if(text?.includes('štít'))out.mentions++
    assert.deepEqual(b.replay(args),expected)
    out.identical++
   }
  }
  if(out.matches>=24)break
 }
}
const final=[...cohort(folder)].flatMap(x=>x.rows.filter(r=>r.boss==='architect')).flatMap(r=>r.actions)
const repeats=final.filter(t=>t.again&&t.test!=null&&'miss' in t)
result.forecasts={repeat:repeats.length,secondMiss:repeats.filter(t=>t.miss).length,variation:repeats.filter(t=>t.id==='15d').length,
 withoutRepeat:final.filter(t=>t.id==='15d'&&!t.again).length}
console.log(JSON.stringify(result,null,2))
