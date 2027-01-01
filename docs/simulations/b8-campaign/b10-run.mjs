// Validation only. Preserve every capped attempt and label it separately.
import {campaign} from './campaign15.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import assert from 'node:assert/strict'
import {required} from './d4.mjs'
const [policy,offset,only]=process.argv.slice(2)
assert(['steady','rotate'].includes(policy)&&[40000,60000].includes(+offset))
for(let i=0;i<12;i++){
 const seed=(i<6?i+1:9995+i)+Number(offset)
 for(const [j,rescue] of FIRST_RESCUES.entries()){
  if(only&&only!==seed+'-'+rescue)continue
  const gear=['none','hydra','keeper'][(i+j)%3]
  const x=campaign(seed,rescue,policy==='rotate',gear,.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,
   rewards:true,d2:true,d3:true,relief:1,master:'mixed',d4:{policy,powers:true,shield:12,sweep:false}})
  for(const r of x.rows){
   const hero=required[r.stage]
   assert(!hero||r.team.includes(hero))
   assert(!r.power||hero===r.power)
   if(r.limit)console.error('CAPPED',policy,seed,rescue,r.stage,r.attempt+1)
  }
  const last=x.rows.at(-1)
  console.log(JSON.stringify({...x,policy,powers:true,boost:3,shield:12,won:last.stage===15&&last.win}))
 }
}
