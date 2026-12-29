import {arena,duel,aggregate} from './k212d-lab.mjs'
import {slotsFor} from './k212c-run.mjs'
import assert from 'node:assert/strict'
// Confirm the complete candidate and two one-point sensitivity checks on new deals.
// One reward at a time. Rank II here upgrades only the reward under study.
const [state,t,phase='final']=process.argv.slice(2),team=Number(t)
assert(['final','balance'].includes(phase))
const balance=phase==='balance'
const weaker=name=>balance&&name==='d'
const startFor=name=>name==='original'||weaker(name)?name:'c'
assert(['normal','low','route'].includes(state)&&[0,1,2,3].includes(team))
const rows=[]
const seeds=(balance?[610000,630000]:[510000,530000]).flatMap(b=>Array.from({length:50},(_,i)=>b+i+1))
const starts={}
function play(slot,rank,rule,name){
 const ctx=arena(team,state,slot,rank,rule,Number(name==='d'||name==='probe'),weaker(name)?3:4)
 return seeds.map((seed,i)=>duel(ctx,seed,slot,starts[startFor(name)]?.[i].life))
}
const bases={}
for(const name of ['original','c','d']){
 if(state==='route'&&startFor(name)===name){
  const ctx=arena(0,'hydra','-',1,name==='d'?'c':name,0,weaker(name)?3:4)
  starts[name]=seeds.map(seed=>duel(ctx,seed,'-'))
  assert(starts[name].every(x=>x.i===1),'Hydra KO needs the separate K2.9 recovery rules')
 }
 bases[name]=play('-',1,name==='d'?'c':name,name)
}
if(balance)bases.probe=play('-',1,'c','probe')
for(const key of ['-','B','C'])for(const slot of key==='-'?['-']:slotsFor(team,key)){
 for(const rank of key==='-'||state==='route'?[1]:[1,2]){
  // balance compares only one difference (shield bash bonus) between d and probe.
  const rules=balance?{original:'original',c:'c',d:key==='B'?'cap5':'spread4',probe:key==='B'?'cap5':'spread4'}:{original:'original',c:'c',d:key==='B'?'cap5':'smoke5',probe:key==='B'?'cap4':'spread4'}
  const sample=key==='-'?bases:{}
  if(key!=='-')for(const [name,rule] of Object.entries(rules)){
   sample[name]=balance&&team===1&&state!=='route'&&name==='probe'?sample.d:play(slot,rank,rule,name)
  }
  for(const [name,out] of Object.entries(sample)){
   const baseline=bases[name==='probe'&&!balance?'d':name]
   rows.push(aggregate({phase,state,team,key,slot,rank,name},out,
    {original:sample.original,c:sample.c,base:baseline,d:sample.d}))
  }
 }
}
console.log(JSON.stringify(rows))
