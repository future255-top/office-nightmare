import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {isDeepStrictEqual as same} from 'node:util'
import {canUseUltimate,cardCost,limits} from '../b3-abilities.mjs'
import {replayKeeper} from '../b7-keeper.mjs'
import {measure,samples} from './sample.mjs'
import {rotation} from './rotation.mjs'

const eligible=h=>h.team.filter(t=>canUseUltimate(h,t.id)).map(t=>t.id)
// Use a counter separate from actual game charge. An opportunity requires
// another decision in the real log. Never play a hypothetical second ulti.
export function timing(record){
 const {initial,steps,final}=replayKeeper(record)
 if(final.outcome==='active')throw Error('Chýba koniec boja')
 let h=initial.heroes,first=null,used=null,full=null,paid=0,next=null
 for(const [i,{state}] of steps.entries()){
  const [key]=record.moves[i],index=i+1
  const point={index,turn:h.turn,remaining:final.heroes.turn-h.turn}
  if(!first){
   const heroes=eligible(h)
   if(heroes.length)first={...point,heroes}
  }
  if(full&&!next){
   const heroes=eligible({...h,usedBy:null,charge:limits.charge})
   if(heroes.length)next={...point,heroes}
  }
  if(key.startsWith('!')){
   const owner=state.heroes.usedBy
   if(used||!eligible(h).includes(owner))throw Error('Neplatné použitie ulti')
   used={...point,owner}
  }else if(used&&!full&&key!=='end'){
   paid+=cardCost(h,key)
   if(paid>=limits.charge)full={index,turn:h.turn}
  }
  h=state.heroes
 }
 return {seed:record.entry.hydra.seed,team:initial.heroes.team.map(t=>t.id),
  turns:h.turn,decisions:steps.length,outcome:final.outcome,first,used,full,next}
}
function increment(data,key){data[key]=(data[key]??0)+1}
export function summarizeTiming(rows){
 const counts={fights:rows.length,decisions:0,noOpportunity:0,unused:0,used:0,
  chargedAgain:0,possible:0,lastTurn:0,beforeLast:0,firstTurns:{},useTurns:{},
  leftAfterUse:{},owners:{},outcomes:{},nextTurns:{},lastSeeds:[]}
 for(const {seed,outcome,decisions,first,used,full,next} of rows){
  counts.decisions+=decisions
  increment(counts.outcomes,outcome)
  if(!first){counts.noOpportunity++;continue}
  increment(counts.firstTurns,first.turn)
  if(!used){counts.unused++;continue}
  counts.used++
  increment(counts.useTurns,used.turn)
  increment(counts.owners,used.owner)
  increment(counts.leftAfterUse,used.remaining)
  if(full)counts.chargedAgain++
  if(next){
   counts.possible++
   increment(counts.nextTurns,next.turn)
   if(next.remaining)counts.beforeLast++
   else {counts.lastTurn++;counts.lastSeeds.push(seed)}
  }
 }
 return counts
}

export function timingReport(rows){
 const groups=Map.groupBy(rows,r=>r.strategy)
 return {all:summarizeTiming(rows),strategies:[...groups].map(([strategy,list])=>({
  strategy,...summarizeTiming(list),teams:[...Map.groupBy(list,r=>r.team.join('/'))].map(
   ([key,team])=>({team:key.split('/'),...summarizeTiming(team)}))
 }))}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const saved=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url),'utf8'))
 const strategies=saved('strategies'),rotations=saved('rotation')
 let offset=0
 for(const [sample,seeds] of Object.entries(samples)){
  const rows=[]
  function add(row,strategy=row.strategy){
   const data={strategy,...timing(row.record)}
   if(process.argv.includes('--records'))console.log(JSON.stringify({sample,...data}))
   rows.push(data)
  }
  const baseline=measure(seeds,b=>b.rows.forEach(row=>add(row)))
  const rotated=rotation(seeds,offset,b=>add(b.substitutions[b.slot],'experimenter'))
  if(!same(baseline,strategies[sample])||!same(rotated,rotations[sample]))
   throw Error('Rozpor s uloženou vzorkou '+sample)
  console.log(JSON.stringify({sample,report:timingReport(rows)}))
  offset+=seeds.length
 }
}
