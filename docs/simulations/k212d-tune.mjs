import {arena,duel,aggregate} from './k212d-lab.mjs'
import {slotsFor} from './k212c-run.mjs'
import assert from 'node:assert/strict'
// Matched sensitivity tests on the validation bank. No new observations counted.
const [state,t]=process.argv.slice(2),team=Number(t)
assert(['normal','low'].includes(state)&&[0,1,2,3].includes(team))
const rows=[]
const seeds=[310000,330000].flatMap(b=>Array.from({length:50},(_,i)=>b+i+1))
const play=(slot,name,shift=0)=>{
 const game=arena(team,state,slot,1,name,shift)
 return seeds.map(seed=>duel(game,seed,slot))
}
for(const key of ['-','B','C'])for(const slot of key==='-'?['-']:slotsFor(team,key)){
 if(key!=='C'&&team===0)continue
 const ref=key==='-'?'c':key==='C'?'c':'cap5'
 const control=play(slot,ref)
 const add=(name,out)=>rows.push(aggregate({phase:'tune',state,team,key,slot,rank:1,name},out,{ref:control}))
 add(ref,control)
 if(team!==0)add('serum',play(slot,ref,1))
 if(key==='C')for(const v of ['spread4','spread5','pick3'])add(v,play(slot,v))
}
console.log(JSON.stringify(rows))
