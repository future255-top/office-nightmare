import {campaign} from './campaign15.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import assert from 'node:assert/strict'
const [mode,part]=process.argv.slice(2)
assert(['control','A','B','C','C2','C3'].includes(mode))
for(let i=Number(part);i<12;i+=2){
 const seed=i<6?i+1:9995+i
 for(const [j,rescue] of FIRST_RESCUES.entries())for(const rotate of [false,true]){
  const gear=['none','hydra','keeper'][(i+j)%3]
  const x=campaign(seed,rescue,rotate,gear,.75,mode==='control'?null:{mode})
  console.log(JSON.stringify({mode,...x}))
 }
}
