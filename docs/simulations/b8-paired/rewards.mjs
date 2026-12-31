// Controlled first attempts, never pick a prize using the result of a fight.
// Each legal reward plays once per seed. Its row can be reused in contrasts.
import {isDeepStrictEqual as same} from 'node:util'
import {pathToFileURL} from 'node:url'
import {average} from '../b8/strategies.mjs'
import {party} from '../b7-trio.mjs'
import {samples,opening,checked,totals,contrast,validateSeeds} from './sample.mjs'

export function rewards(seeds,emit=()=>{}){
 validateSeeds(seeds)
 let layout
 const batches=seeds.map(seed=>{
  const group=opening(seed).groups.find(g=>same(g.team,party))
  if(!group)throw Error('Chýba pôvodná trojica '+seed)
  const options=group.variants.map(v=>v.entry.reward)
  layout??={options,exchanges:group.exchanges}
  if(!same(layout,{options,exchanges:group.exchanges}))throw Error('Rozdielne možnosti '+seed)
  const rows=group.variants.map(({entry})=>checked(entry,average))
  emit(structuredClone({seed,rows}))
  return rows
 })
 const variants=layout.options.map((reward,i)=>({reward,...totals(batches.map(rows=>rows[i]))}))
 const pairs=layout.exchanges.map(({slot,upgrade,swap})=>{
  const line=batches.map(rows=>[rows[upgrade],rows[swap]])
  const changed=line.flatMap(([a,b],i)=>a.outcome===b.outcome?[]:[{
   seed:seeds[i],upgrade:a.outcome,swap:b.outcome
  }])
  return {slot,replacement:layout.options[swap].key,...contrast(line),changed}
 })
 const histogram={}
 for(const rows of batches){
  const n=rows.filter(r=>r.outcome==='win').length
  histogram[n]=(histogram[n]??0)+1
 }
 return {format:'B8.2d/1',combat:[average.id,average.version],team:[...party],rescue:'elixir',
  seeds:[...seeds],variants,pairs,histogram}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 for(const [sample,seeds] of Object.entries(samples)){
  const report=rewards(seeds,process.argv.includes('--records')?row=>console.log(JSON.stringify({sample,...row})):undefined)
  console.log(JSON.stringify({sample,report}))
 }
}
