// Reuse an identical Hydra opening and Keeper shuffle for each matched comparison.
import assert from 'node:assert/strict'
import {training} from './k15-rules.mjs'
import {entry,keeperSeed} from './k16-match.mjs'
import {fight} from './k16-run.mjs'

export function compare({setup,teams,choices,powers}){
 const n=Number(process.argv[2]||200),offset=Number(process.argv[3]||0)
 assert(Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(offset)&&offset>=0)
 const seeds=Array.from({length:n},(_,i)=>offset+i+1)
 function out(kind,team,prize,power,results){
  const winners=results.filter(v=>v.win)
  console.log(JSON.stringify({kind,team,prize,power,offset,n:results.length,w:winners.length,
   alive:winners.filter(v=>v.all).length,turns:winners.length?+(winners.reduce((a,r)=>a+r.turn,0)/winners.length).toFixed(2):null}))
 }
 for(const kind of ['first','greedy','plan']){
  const intro=training({handSize:5})
  const starts=seeds.map(seed=>fight(intro,0,seed,kind))
  out(kind,'hydra','',0,starts)
  for(const team of teams)for(const prize of choices){
   for(const power of prize.startsWith('*')?powers:[0]){
    const a=setup({team,prize,power:power||undefined}),results=[]
    for(const [i,z] of starts.entries()){
     if(z.win)results.push(fight(a,1,keeperSeed(seeds[i]),kind,entry(z.life,'half',team)))
    }
    out(kind,team,prize,power,results)
   }
  }
 }
}
