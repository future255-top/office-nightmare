import {illusion} from './illusion.mjs'
import {administrator} from './admin.mjs'
import {replicator} from './replicator.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import {prefix,advance,order,reward,initial,play} from './length.mjs'
import {prototype} from './prototypes.mjs'
import {devourer} from './kpi.mjs'
import {archivist} from './archivist.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const previous=JSON.parse(readFileSync(new URL('admin.json',import.meta.url)))
const rows=[],refs=JSON.parse(readFileSync(new URL('length.json',import.meta.url)))
for(const seed of new Set(refs.map(x=>x.seed)))for(const rescue of FIRST_RESCUES){
 const start=prefix(seed,rescue),key=seed*997+FIRST_RESCUES.indexOf(rescue)
 const fw=prototype('Firewall',key,true)
 for(const rotate of [false,true]){
  const p=structuredClone(start)
  assert(advance(p,'Firewall',8,rotate,{...fw,start:fw.startProtocols})&&advance(p,8,9,rotate)&&advance(p,'Archivist',10,rotate,archivist(key)))
  assert(advance(p,'KPI',11,rotate,devourer(key+1753,true)))
  if(!advance(p,'Replicator',12,rotate,replicator(key+313))){rows.push({seed,rescue,rotate,stop:12});continue}
  assert(advance(p,'Admin',13,rotate,administrator(key+179)))
  const team=order(p,rotate,0),s=initial(p,9,team,reward(p,team)?.slots??p.slots)
  const ref=previous.find(x=>x.seed===seed&&x.rescue===rescue&&x.rotate===rotate)
  const old=play(structuredClone(s),9,'average')
  assert.deepEqual([old.win,old.turns],[ref.read.win,ref.read.turns])
  function trial(options){
   const m=illusion((key*2+Number(rotate))^781,options)
   let found=0,total=0,bursts=0,secret=false
   const r=play(m.start(s),9,'average',m,(a,move,b)=>{
    if(move[0]==='mirror'){
     total+=m.puzzle(a).copies
     found+=move[1].length
    }
    bursts=b.bursts
    secret=b.secret
   })
   assert(!r.stalled)
   return {win:r.win,turns:r.turns,found,total,bursts,secret}
  }
  const exact=trial({}),mixed=trial({accuracy:.75}),half=trial({accuracy:.5}),ignore=trial({accuracy:0})
  assert.equal(exact.found,exact.total)
  assert.equal(ignore.found,0)
  rows.push({seed,rescue,rotate,team,old:old.win,exact,mixed,half,ignore})
 }
}
console.log(JSON.stringify(rows))
