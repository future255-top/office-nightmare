import {pathToFileURL} from 'node:url'
import {average} from '../b8/strategies.mjs'
import {party} from '../b7-trio.mjs'
import {samples,opening,select,checked,totals,contrast,validateSeeds} from './sample.mjs'

// The experimenter changes the lineup, not the combat policy. Allocate
// before reading a hand. A split run continues at the previous offset.
export function schedule(seeds,offset=0){
 validateSeeds(seeds)
 if(!Number.isSafeInteger(offset)||offset<0)throw Error('Neplatný začiatok rotácie')
 return seeds.map((seed,i)=>({seed,slot:(offset%3+i)%3}))
}
function compare(pairs){
 return {original:totals(pairs.map(p=>p[0])),elixir:totals(pairs.map(p=>p[1])),
  paired:contrast(pairs)}
}
export function rotation(seeds,offset=0,emit=()=>{}){
 const plan=schedule(seeds,offset),selected=[],bySlot=party.map(()=>[])
 for(const {seed,slot} of plan){
  const {groups}=opening(seed)
  // Two common controls suffice for three substitutions. No credit for
  // a card owned by a benched hero. Health follows the actual recovery.
  const baseline=new Map()
  const substitutions=party.map((_,i)=>{
   const reward={kind:'II',key:i===1?'v':'a'}
   if(!baseline.has(reward.key))baseline.set(reward.key,checked(select(groups,party,reward),average))
   const team=party.with(i,'elixir')
   const row=checked(select(groups,team,reward),average)
   const pair=[baseline.get(reward.key),row]
   bySlot[i].push(pair)
   if(i===slot)selected.push(pair)
   return row
  })
  emit(structuredClone({seed,slot,controls:[...baseline.values()],substitutions}))
 }
 return {format:'B8.1g/1',strategy:'experimenter',combat:[average.id,average.version],
  plan,primary:compare(selected),diagnostics:party.map((replaced,i)=>({
   replaced,upgrade:i===1?'v':'a',...compare(bySlot[i])
  }))}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 let offset=0
 for(const [sample,seeds] of Object.entries(samples)){
  const report=rotation(seeds,offset,process.argv.includes('--records')?row=>console.log(JSON.stringify({sample,...row})):undefined)
  console.log(JSON.stringify({sample,report}))
  offset+=seeds.length
 }
}
