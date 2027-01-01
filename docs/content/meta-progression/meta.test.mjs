import test from 'node:test'
import assert from 'node:assert/strict'
import {achievements,evaluate} from './achievements.mjs'
import {heroes,bosses,cards,recipes,card,code,unique} from './catalog.mjs'
test('MP1 · catalog and conditions',()=>{
 for(const [items,n] of [[heroes,10],[cards,40],[recipes,85],[bosses,15],[achievements,60]]){
   assert.equal(items.length,n)
   assert.ok(unique(items.map(x=>x.id)))
 }
 assert.ok(recipes.every(r=>r.cards.every(card)))
 assert.ok(unique(achievements.map(a=>a.name)))
 for(const [field,counts] of [['category',[15,10,8,7,5,5,10]],['rarity',[25,20,10,5]]])
   assert.deepEqual(Object.values(Object.groupBy(achievements,a=>a[field])).map(a=>a.length),counts)
 achievements.forEach((a,i)=>{
   assert.equal(a.id,code('ACH',i+1))
   const {metric,target}=a.condition
   const run=(n,owned)=>evaluate({[metric]:n},owned,a.modes[0]).awards.includes(a.id)
   assert.ok(run(target)&&!run(target-1)&&!run(target,[a.id]))
 })
 assert.equal(Object.keys(evaluate({},[],'menu').progress).length,50)
 assert.ok(!evaluate({'boss.hydra':1},[],'free').awards.length)
})
import {unlocked,rewards,toggle,equipment} from './rewards.mjs'
test('MP2 · exact thresholds and restore',()=>{
 const ids=achievements.map(a=>a.id)
 assert.deepEqual(rewards.map(r=>r.threshold),[5,10,15,20,25,30,40,50,60])
 for(let i=0;i<=60;i++){
   const got=ids.slice(0,i)
   assert.deepEqual(unlocked([...got,...got,'fake']),rewards.filter(r=>r.threshold<=i).map(r=>r.id))
 }
 assert.throws(()=>toggle([],[],'RWD-05',true))
 assert.deepEqual(toggle(ids,['RWD-05'],'RWD-05',false),[])
 assert.equal(equipment(ids,unlocked(ids)).length,6)
})
