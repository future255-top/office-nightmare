import {replicator} from './replicator.mjs'
import {dialogue} from './banter.mjs'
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
  const team=order(p,rotate,0),s=initial(p,'Replicator',team,reward(p,team)?.slots??p.slots)
  const m=replicator(key+313),events=[],speech=dialogue(key+rotate)
  let pairs=0,triples=0
  const r=play(m.start(s),'Replicator','average',m,(a,move,b)=>{
   const turn=a.heroes.turn
   if(move[0]!=='end'&&a.scan.broken!==b.scan.broken){
    if(b.scan.broken===15){triples++;events.push('triple')}
    else {pairs++;events.push('pair')}
   }
   if(move[0]!=='end'&&b.outcome==='active')return
   if(turn===1)events.push('open')
   if(b.outcome==='win')events.push('defeat')
   else if(b.outcome==='loss')events.push('victory')
   else if(move[0]==='end'){
    if(a.opening.before>=85&&b.heroes.boss<85)events.push('phase')
    if(a.scan.left===1&&!a.scan.broken){
     const copies=Object.values(a.scan.copies)
     if(!copies.length)events.push('empty')
     else events.push(...copies.map(x=>x[0]),'copy')
    }
    if(b.heroes.team.some((t,i)=>!t.hp&&a.heroes.team[i].hp))events.push('fallen')
    if(b.heroes.boss<35)events.push('low')
    if(b.scan.left===2)events.push(b.scan.targets.length===2?'double':'scan')
   }
   speech.say(turn,events.splice(0),b.heroes.team)
  })
  rows.push({seed,rescue,rotate,team,win:r.win,turns:r.turns,stalled:!!r.stalled,pairs,triples,lines:speech.lines})
 }
}
console.log(JSON.stringify(rows))
