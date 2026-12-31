// Acceptance check for the six Hydra strategies. The complete reference
// sample lives here only. The batch runner itself keeps one part at a time.
import assert from 'node:assert/strict'
import {mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {auditHydra} from './b8-audit.mjs'
import {controls, deals, players, runPairs} from './b8/run.mjs'
import {summarize} from './b8/compare.mjs'
import {parts, planRange, runPart} from './b8-batches/batches.mjs'
import {openMeasurement} from './b8-batches/checkpoints.mjs'
import {summarizeParts} from './b8-batches/summary.mjs'

export function auditBatches(){
 const plan=planRange(1,100,7)
 // Reverse player order in the direct run. Check actual decisions, including
 // search counters, even when two strategies win in the same number of turns.
 const direct=runPairs(deals,players.toReversed())
 const expected=summarize(direct)
 const descriptor=[...parts(plan)]
 const directory=mkdtempSync(join(tmpdir(),'office-b8-audit-'))
 try{
  const open=()=>openMeasurement({directory,id:'hydra-acceptance',plan})
  const original=open()
  // Keep the short tail, the beginning and two non-adjacent interior parts.
  const stored=[14,0,6,9].map(i=>descriptor[i])
  for(const part of stored){
   const rows=runPart(plan,part)
   assert.equal(original.save(part,rows),true)
   assert.equal(original.save(part,rows),false)
  }
  const recovered=[]
  const reused=[]
  function* restore(){
   for(const chunk of open().resume({reverse:true})){
    if(chunk.reused)reused.push(chunk.part)
    yield chunk
   }
  }
  assert.deepEqual(summarizeParts(plan,restore()),expected)
  assert.deepEqual(reused,stored.toSorted((a,b)=>b.first-a.first))
  function* reread(){
   for(const chunk of open().resume()){
    assert.equal(chunk.reused,true)
    for(const row of chunk.rows){
     assert.deepEqual(row,direct[recovered.length],'B8 decisions on seed '+row.seed)
     recovered.push(row)
    }
    yield chunk
   }
  }
  assert.deepEqual(summarizeParts(plan,reread()),expected)
  assert.deepEqual(recovered.map(row=>row.seed),deals)
  // Rebuild every stored fight in the v21 campaign, independently of B7.
  const checks=runPairs(controls)
  const report=auditHydra({checks,batch:recovered},summarize(recovered,{details:true}))
  assert.deepEqual(report,{controls:36,controlActions:889,fights:600,actions:13301,
   comparisons:1500,ties:315,shorterHp:[371,29,785]})
  return {...report,parts:plan.count,reused:reused.length,computed:plan.count-reused.length}
 }finally{
  rmSync(directory,{recursive:true,force:true})
 }
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(auditBatches()))
