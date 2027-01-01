import {campaign} from './campaign15.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
for(const file of process.argv.slice(2)){
 for(const line of readFileSync(file,'utf8').trim().split('\n')){
  const {rotate,seed,rescue,loadout:g,rows}=JSON.parse(line)
  if(rotate)continue // Both strategies are identical before fight eight.
  const input={seed,rescue,g}
  const run=probe=>campaign(seed,rescue,false,g,.75,probe).rows
  const stuck=!rows.some(x=>x.stage===4)
  input.stuck=stuck
  if(stuck){
   for(const heal of [4,8]){
    const retry=run({stop:3,after:1,heal})
    assert.equal(retry.find(x=>x.stage===3).win,false)
    input['heal'+heal]=retry.at(-1).win
   }
  }else{
   const first=rows.find(x=>x.stage===4)
   const result=run({stop:4,focus:true}).find(x=>x.stage===4)
   assert.equal(first.startHP,result.startHP)
   input.old=first.win;input.focus=result.win
  }
  console.log(JSON.stringify(input))
 }
}
