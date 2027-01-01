import {campaign} from './campaign15.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import assert from 'node:assert/strict'
const [trial,part='0',parts='1',count='12',offset='0']=process.argv.slice(2)
assert(['C2','light','fast','legacy','none','D','hp','card','energy'].includes(trial))
for(let i=Number(part);i<Number(count);i+=Number(parts)){
 const seed=(i<6?i+1:9995+i)+Number(offset)
 for(const [j,rescue] of FIRST_RESCUES.entries())for(const rotate of [false,true]){
  const gear=['none','hydra','keeper'][(i+j)%3]
  try{
   const x=campaign(seed,rescue,rotate,gear,.75,{mode:'C2',light:trial==='light',fast:trial==='fast',trial:trial==='C2'?null:trial})
   console.log(JSON.stringify({trial,...x}))
  }catch(e){console.error({trial,seed,rescue,rotate,gear});throw e}
 }
}
