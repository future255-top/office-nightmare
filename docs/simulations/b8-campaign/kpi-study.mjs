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
  const team=order(p,rotate,0),s=initial(p,'KPI',team,reward(p,team)?.slots??p.slots)
  function trial(aware){
   const m=devourer(key+1753,aware),events={},goals={}
   const r=play(m.start(structuredClone(s)),'KPI','average',m,(a,move,b)=>{
    if(move[0]!=='end')return
    if(a.kpi.left===2)goals[a.kpi.kind]=(goals[a.kpi.kind]??0)+1
    if(b.event)events[b.event]=(events[b.event]??0)+1
   })
   return {win:r.win,turns:r.turns,stalled:!!r.stalled,events,goals}
  }
  rows.push({seed,rescue,rotate,team,ignore:trial(false),aware:trial(true)})
 }
}
console.log(JSON.stringify(rows))
