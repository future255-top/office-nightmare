// Fixed protocols, identical seed ranges. Only simulation files are imported.
// Node: node k16-study.mjs 500 0 core > core.jsonl
import {training, sum, tradable} from './k15-rules.mjs'
import {entry,keeperSeed} from './k16-match.mjs'
import {fight} from './k16-run.mjs'
import assert from 'node:assert/strict'
const n=Number(process.argv[2]||500),start=Number(process.argv[3]||0),block=process.argv[4]||'core'
assert(Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(start)&&start>=0)
assert(['core','rewards','draw','cost','lineups'].includes(block))
const seeds=Array.from({length:n},(_,i)=>start+i+1)
const policy=['first','rush','greedy','plan']
function summary(meta,r){
 const v=r.filter(x=>x.win),sz=v.length
 const tot=(k,rows=r)=>sum(rows.map(z=>+z[k]))
 const avg=(k,rows=v)=>rows.length?+(tot(k,rows)/rows.length).toFixed(3):null
 console.log(JSON.stringify({...meta,start,n:r.length,w:sz,all:tot('all',v),t:avg('turn'),hp:avg('hp'),draws:tot('draws'),pulled:tot('pulled'),wasted:tot('wasted'),exposed:tot('exposed'),hits:tot('hits'),unspent:tot('unspent'),turns:tot('turn'),ot:tot('ot'),spent:tot('emptied'),gate:tot('gate'),stop:tot('stopped')}))
}
const cache=new Map()
function hydra(handSize,kind){
 const key=handSize+kind
 if(cache.has(key))return cache.get(key)
 const a=training({handSize})
 const r=seeds.map(seed=>fight(a,0,seed,kind))
 cache.set(key,r);summary({b:0,handSize,kind},r)
 return r
}
function test(handSize,kind,team,restore='half',area=2,prize='',lead=kind,drawCost=1){
 const last=hydra(handSize,lead),a=training({team,handSize,area,prize,drawCost})
 const r=[]
 for(const [i,s] of last.entries())if(s.win)r.push(fight(a,1,keeperSeed(seeds[i]),kind,entry(s.life,restore,team)))
 summary({b:1,handSize,kind,team,restore,area,prize,lead,drawCost},r)
}
if(block==='core'){
 for(const k of policy){
  for(const h of [4,5,6]){
   // Same Keeper, same starting deck, only the hand and healing vary.
   for(const mode of ['full','half','four'])test(h,k,0,mode)
   test(h,k,0,'half',2,'+a')
   test(h,k,0,'half',2,'*r')
  }
  for(const team of [0,1,2,3]){
   for(const area of [0,1,2]){
    if(area!==2||team!==0)test(4,k,team,'half',area)
    if(area!==2||team!==0)test(4,k,team,'half',area,['+a','+x','+d','+g'][team])
   }
  }
 }
}
if(block==='rewards'){
 for(const k of policy)for(const team of [0,1,2,3]){
  for(const id of training({team}).deck)for(const mode of tradable(id)?['+','*']:['+'])test(4,k,team,'half',2,mode+id)
 }
}
if(block==='draw'){
 // Condition on exactly the same post-Hydra health, even if draw policy changes.
 for(const h of [4,5,6])for(const kind of ['plan','never','early']){
  for(const prize of ['','+r'])test(h,kind,0,'half',2,prize,'plan')
 }
}

if(block==='cost'){
 // Change only the price in fight 2. Start with the same post-Hydra HP.
 for(const kind of ['plan','early','first'])for(const drawCost of [1,2]){
  for(const prize of ['','+r'])test(4,kind,0,'half',2,prize,'plan',drawCost)
 }
}
if(block==='lineups'){
 for(const h of [4,5,6])for(const kind of policy)for(const team of [0,1,2,3]){
  test(h,kind,team,'half',2)
 }
}
