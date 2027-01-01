import {campaign} from './campaign15.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import assert from 'node:assert/strict'
const [name,offset,part='0',parts='1']=process.argv.slice(2)
assert(['C3-live','A','B','mixed','II','pilot','D2','D3','late'].includes(name)&&['0','20000'].includes(offset))
const late=name==='late',d3=late||name==='D3',d2=d3||name==='D2'
for(let i=Number(part);i<12;i+=Number(parts)){
 const seed=(i<6?i+1:9995+i)+Number(offset)
 for(const [j,rescue] of FIRST_RESCUES.entries())for(const rotate of [false,true]){
  const gear=['none','hydra','keeper'][(i+j)%3]
  try{
   const x=campaign(seed,rescue,rotate,gear,.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,rewards:true,d2,d3,late,relief:d2||name==='pilot'?1:0,master:d2||name==='pilot'?'mixed':name==='C3-live'?null:name})
   console.log(JSON.stringify({name,offset,...x}))
  }catch(e){console.error({name,seed,rescue,rotate,gear});throw e}
 }
}
