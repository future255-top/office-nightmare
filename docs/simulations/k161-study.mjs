import assert from 'node:assert/strict'
import {training,tradable} from './k15-rules.mjs'
import {entry,keeperSeed} from './k16-match.mjs'
import {fight} from './k16-run.mjs'
import {profile,healthOptions} from './k161-keeper.mjs'
const n=Number(process.argv[2]||500),start=Number(process.argv[3]||0),block=process.argv[4]||'core'
assert(Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(start)&&start>=0)
assert(['core','rewards','teams','fixed','hp'].includes(block))
const seeds=Array.from({length:n},(_,i)=>start+i+1)
const strategies=['first','rush','greedy','plan']
const hydra=training({handSize:5})
const runs=new Map()
function measure(tags,results){
 const wins=results.filter(v=>v.win)
 const total=(a,k)=>a.reduce((s,v)=>s+Number(v[k]),0)
 const avg=k=>wins.length?+(total(wins,k)/wins.length).toFixed(3):null
 console.log(JSON.stringify({block,start,...tags,n:results.length,w:wins.length,all:total(wins,'all'),turns:avg('turn'),hpLeft:avg('hp'),ot:total(results,'ot'),spent:total(results,'emptied')}))
}
function firstBoss(kind){
 if(!runs.has(kind)){
  const r=seeds.map(seed=>fight(hydra,0,seed,kind))
  measure({boss:0,kind},r)
  runs.set(kind,r)
 }
 return runs.get(kind)
}
function test(kind,style,hp,team=0,prize='+a'){
 const keeper=profile(style,hp)
 const a=training({handSize:5,keeper,team,prize})
 const lead=block==='fixed'?'plan':kind
 const results=[]
 for(const [i,prev] of firstBoss(lead).entries()){
  if(prev.win)results.push(fight(a,1,keeperSeed(seeds[i]),kind,entry(prev.life,'half',team)))
 }
 measure({boss:1,kind,lead,style,hp,team,prize},results)
}
for(const kind of strategies){
 if(block==='core'||block==='fixed'){
  for(const [style,hp] of [[0,112],[0,136],[1,112],[1,136],[2,136],[3,136]]){
   for(const prize of ['+a','*r'])test(kind,style,hp,0,prize)
  }
 }
 if(block==='teams'){
  for(const style of [0,2,3])for(let t=0;t<4;t++){
   test(kind,style,136,t,'')
   test(kind,style,136,t,['+a','+a','+d','+a'][t])
  }
 }
 if(block==='hp'){
  for(const hp of healthOptions)for(const style of [2,3])test(kind,style,hp)
 }
 if(block==='rewards'){
  for(let t=0;t<4;t++)for(const id of training({team:t}).deck){
   for(const prefix of tradable(id)?['+','*']:['+'])test(kind,3,136,t,prefix+id)
  }
 }
}
