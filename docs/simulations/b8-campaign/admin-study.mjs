import {administrator} from './admin.mjs'
import {initialHealth} from '../b5/recovery.mjs'
import {models} from './models.mjs'
import {replicator} from './replicator.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import {prefix,advance,order,reward,initial,play} from './length.mjs'
import {prototype} from './prototypes.mjs'
import {devourer} from './kpi.mjs'
import {archivist} from './archivist.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const rows=[],refs=JSON.parse(readFileSync(new URL('length.json',import.meta.url)))
for(const seed of new Set(refs.map(x=>x.seed)))for(const rescue of FIRST_RESCUES){
 const start=prefix(seed,rescue),key=seed*997+FIRST_RESCUES.indexOf(rescue)
 const fw=prototype('Firewall',key,true)
 for(const rotate of [false,true]){
  const p=structuredClone(start)
  assert(advance(p,'Firewall',8,rotate,{...fw,start:fw.startProtocols})&&advance(p,8,9,rotate)&&advance(p,'Archivist',10,rotate,archivist(key)))
  assert(advance(p,'KPI',11,rotate,devourer(key+1753,true)))
  if(!advance(p,'Replicator',12,rotate,replicator(key+313))){rows.push({seed,rescue,rotate,stop:12});continue}
  p.hp=initialHealth(p.route)
  const team=order(p,rotate,0),s=initial(p,'Admin',team,p.slots)
  function trial(policy){
   const m=administrator(key+179,policy),uses=[],ready=[]
   let lost=0,phase2=0
   const r=play(m.start(s),'Admin','average',m,(a,move,b)=>{
    if(a.keys<3&&b.keys===3)ready.push(a.heroes.turn)
    if(move[0]==='keys')uses.push([a.heroes.turn,move[1]])
    lost=b.wasted??lost
    if(b.locks?.length===2)phase2=1
   })
   return {win:r.win,turns:r.turns,stalled:!!r.stalled,uses,ready,lost,phase2}
  }
  const row={seed,rescue,rotate,team,none:trial('none'),now:trial('now'),hold:trial('hold'),reserve:trial('reserve')}
  if(advance(p,'Admin',13,rotate,administrator(key+179))){
   const team14=order(p,rotate,0),state=initial(p,9,team14,reward(p,team14)?.slots??p.slots)
   function mirror(miss){
    const base=models[9],m=miss?{...base,special:x=>base.special(x,'beginner')}:base
    let final=null
    const r=play(structuredClone(state),9,'average',m,(a,move,b)=>{
     if(b.outcome==='loss')final=m.intent(a).name
    })
    return {win:r.win,turns:r.turns,final,stalled:!!r.stalled}
   }
   row.read=mirror(false);row.miss=mirror(true)
  }
  rows.push(row)
 }
}
console.log(JSON.stringify(rows))
