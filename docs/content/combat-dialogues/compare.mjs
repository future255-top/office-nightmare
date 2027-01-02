import {cohort,ids} from './cohort.mjs'
import {bench} from './bench.mjs'
import {styles,modes,variant} from './variants.mjs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const [root,folder,contract,slice]=process.argv.slice(2)
const opt=variant()
const b=await bench(root,contract,opt)
const {allRecipes}=await import(pathToFileURL(resolve(root,'docs/simulations/b8-campaign/synergy.mjs')))
const custom=slice.startsWith('s')
const indices=custom?[2,16]:[[0,2,4,8,11],[12,14,16,20,23]][Number(slice)]
const policies=custom?styles.slice(Number(slice[1])*2,Number(slice[1])*2+2):[null]
for(const x of cohort(folder,contract,indices)){
 const fixtures=x.inputs()
 for(const [i,r] of x.rows.entries()){
  if(r.attempt!==1)continue
  for(const style of policies){
   const records=[]
   let reference
   for(const mode of modes){
    opt.choose(mode,style,allRecipes)
    const replay=b.replay(fixtures[i])
    assert.equal(replay.opening,r.opening)
    if(mode==='D5'){
     reference=ids(replay).join('/')
     if(!style){
      const {attempt,stage,...original}=r
      assert.deepEqual(replay,original)
     }
    }
    records.push([replay.outcome,replay.turns,replay.changes,replay.ult,replay.pairs,Number(ids(replay).join('/')!==reference)])
   }
   console.log(JSON.stringify([x.id,style,r.boss,records]))
  }
 }
}
