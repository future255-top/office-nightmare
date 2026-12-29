import {series,stats,run,slotsFor} from './k212c-run.mjs'
import {selection,light,options,game} from './k212c-spells.mjs'
import assert from 'node:assert/strict'
const [stage,key,state]=process.argv.slice(2)
const ranges={pilot:[30000,50000],confirm:[90000,110000],light:[150000,170000]}
const seeds=ranges[stage].flatMap(b=>Array.from({length:stage==='pilot'?20:50},(_,i)=>b+i+1))
if(key!=='joint'){
 const variants=stage==='pilot'?options[key]:stage==='confirm'?[selection[key]]:[...new Set([selection[key],light[key]])]
 console.log(JSON.stringify(series(key,state,stage,seeds,variants)))
}else{
 assert(stage!=='pilot')
 const sets=stage==='confirm'?[['bundle',selection]]:[['bundle',selection],['lighter',light]]
 const rows=[]
 for(let team=0;team<(state==='hydra'?1:4);team++){
  const plain=run(game(team,state,'',false),seeds,'')
  const candidates=[['-','-']]
  if(state!=='hydra')for(const k of ['B','C'])for(const slot of slotsFor(team,k))candidates.push([k,slot])
  for(const [k,slot] of candidates){
   const prize=slot==='-'?'':'*'+slot
   const old=prize?run(game(team,state,prize,false),seeds,k):plain
   for(const [name,opts] of sets){
    const ctx=game(team,state,prize,false,opts)
    const result=run(ctx,seeds,k)
    rows.push(stats({mode:stage==='light'?'mix':'joint',k,state,team,slot,rank:1,name},result,old,plain))
   }
  }
 }
 console.log(JSON.stringify(rows))
}
