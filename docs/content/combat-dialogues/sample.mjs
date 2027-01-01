import {bench} from './bench.mjs'
import {writeFileSync} from 'node:fs'
import {serialize} from 'node:v8'
import assert from 'node:assert/strict'
const [root,folder,contract,start,end]=process.argv.slice(2)
const b=await bench(root,contract,{capture:true})
for(let index=+start;index<+end;index++)for(let j=0;j<7;j++){
 const {id,rows,fixtures}=b.run(index,j)
 const key=folder+'/'+contract+'-'+index+'-'+j
 writeFileSync(key+'.bin',serialize(fixtures))
 const repeat=[]
 if(contract==='day'&&[0,12,8,20].includes(index))for(const [i,r] of rows.entries()){
  if(r.attempt!==1)continue
  const args=structuredClone(fixtures[i])
  args[4]=(args[4]^0x53a9)>>>0||1
  const x=b.replay(args)
  assert.deepEqual(x.team,r.team)
  repeat.push(x)
 }
 writeFileSync(key+'.json',JSON.stringify({id,rows,repeat}))
 console.log(id,rows.length)
}
