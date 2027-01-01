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
import {documents,findDocument,reader} from './documents.mjs'
test('MP3 · documents and credits',()=>{
 const ids=documents.map(d=>d.id)
 assert.ok(unique(ids)&&ids.length===15&&unique(documents.map(d=>d.name)))
 for(const [i,d] of documents.entries()){
   const n=d.body.split(/\s+/).length
   assert.ok(n>=80&&n<=220)
   const e={source:'result',doc:d.id,mode:'campaign',chapter:i+1}
   assert.equal(findDocument(e,i,false),null)
   assert.equal(findDocument(e,i+1,false),i===14?null:d.id)
   assert.equal(findDocument({...e,source:'archive'},15,true),d.id)
   if(d.kitchen)assert.equal(findDocument({...e,...d.kitchen,source:'kitchen'},d.kitchen.visit*3,false),d.id)
 }
 assert.equal(reader(ids.slice(1),true).pages.length,0)
 assert.equal(reader(ids,false).scene,null)
 assert.equal(reader(ids,true).scene.id,'ORIGIN')
})
import {secrets,enterView} from './secrets.mjs'
test('MP4 · thirty sequences, one effect per visit',()=>{
 assert.ok(unique(secrets.map(e=>e.name))&&secrets.length===30)
 assert.deepEqual(Object.values(Object.groupBy(secrets,e=>e.area)).map(a=>a.length),[5,5,5,5,5,5])
 for(const e of secrets){
   const play=enterView(e.area)
   assert.equal(e.steps.map(play).at(-1)?.id,e.id)
   assert.equal(e.steps.map(play).at(-1),null)
   assert.equal(e.steps.map(enterView('kitchen')).at(-1),null)
 }
})
import {openFight,defaultDeck,legalDeck,possible,archive} from './archive.mjs'
const all={credits:true,defeated:bosses.map(x=>x.id)},team=['chronos','aegis','ember']
const setup={team,boss:'auditor',difficulty:'Home Office',deck:defaultDeck(team)}
test('MP5 · archive, 120 teams, foreign cards and branches',()=>{
 assert.equal(archive({...all,credits:false}),null)
 assert.throws(()=>openFight({...all,defeated:['hydra']},setup))
 let n=0
 for(const a of heroes)for(const b of heroes)for(const c of heroes)if(a.id<b.id&&b.id<c.id){
   const team=[a.id,b.id,c.id]
   for(const difficulty of archive(all).difficulties)
     for(const boss of all.defeated)openFight(all,{team,boss,difficulty,deck:defaultDeck(team,'III','B')})
   n++
 }
 assert.equal(n,120)
 assert.ok(!legalDeck(['aegis','aegis','ember'],setup.deck))
 for(const item of [{id:'bad',tier:'I'},{id:'aegis-sklad',tier:'I'},{id:'chrono-rez',tier:'III'},setup.deck[1],null])
   assert.throws(()=>openFight(all,{...setup,deck:[item,...setup.deck.slice(1)]}))
})
