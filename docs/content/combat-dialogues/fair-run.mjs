import {cohort} from './cohort.mjs'
import {bench} from './bench.mjs'
import assert from 'node:assert/strict'
import {fair} from './fair.mjs'
const [root,folder,mode,start]=process.argv.slice(2)
const b=await bench(root,mode,{fair:true})
for(const x of cohort(folder,mode,Array.from({length:12},(_,i)=>+start+i))){
 const input=x.inputs()
 for(const [i,row] of x.rows.entries()){
  const run=b.replay(input[i])
  const {attempt,stage,...original}=row
  const actions=run.actions.map(({announcement,finalTarget,aimMismatch,covered,...a})=>a)
  assert.deepEqual({...run,actions},original)
  console.log(JSON.stringify({mode,path:x.id,index:[x.i,x.j,i],boss:row.boss,attempt,turns:row.turns,outcome:row.outcome,...fair(run)}))
 }
}
