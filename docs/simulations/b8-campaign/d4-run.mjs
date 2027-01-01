import {campaign} from './campaign15.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import assert from 'node:assert/strict'
import {required} from './d4.mjs'
const [policy,offset,control]=process.argv.slice(2)
const shield=['12','16'].includes(control)?Number(control):undefined
const powers=control!=='off',rotate=policy==='rotate'
for(let i=0;i<12;i++){
 const seed=(i<6?i+1:9995+i)+Number(offset)
 for(const [j,rescue] of FIRST_RESCUES.entries()){
  const gear=['none','hydra','keeper'][(i+j)%3]
  const x=campaign(seed,rescue,rotate,gear,.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,
   rewards:true,d2:true,d3:true,relief:1,master:'mixed',d4:{policy,powers,shield,sweep:powers&&!shield}})
  for(const r of x.rows){
   const hero=required[r.stage]
   assert(!hero||r.team.includes(hero))
   assert(!r.power||powers&&hero===r.power)
   assert(!r.limit)
  }
  for(const boost of shield?[3]:powers?[0,2,3]:[0]){
   const rows=x.rows.filter(r=>r.stage!==15||r.boost===boost)
   console.log(JSON.stringify({...x,policy,powers,boost,shield,won:rows.at(-1).stage===15&&rows.at(-1).win,rows}))
  }
 }
}
