import {campaign} from './campaign15.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import assert from 'node:assert/strict'
const [name,offset,part='0',parts='1']=process.argv.slice(2)
assert(['C2','C3-live'].includes(name)&&['0','20000'].includes(offset))
const live=name==='C3-live'
for(let i=Number(part);i<12;i+=Number(parts)){
 const seed=(i<6?i+1:9995+i)+Number(offset)
 for(const [j,rescue] of FIRST_RESCUES.entries())for(const rotate of [false,true]){
  const gear=['none','hydra','keeper'][(i+j)%3]
  try{
   const x=campaign(seed,rescue,rotate,gear,.75,{mode:'C2',trial:live?'D':null,light:live,fast:live,live,rewards:true})
   console.log(JSON.stringify({name,offset,...x}))
  }catch(e){console.error({name,seed,rescue,rotate,gear});throw e}
 }
}
