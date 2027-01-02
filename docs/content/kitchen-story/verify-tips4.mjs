import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {at,main} from './reference4.mjs'
import {map} from './learning-map.mjs'
import {cast} from './room.mjs'
import {roster} from './rescues.mjs'
import {loadingBank} from './loading-guide.mjs'
import {openTips,loadingEvent,tipView} from './loading4.mjs'
const source=x=>readFileSync(new URL(at('main','docs/loading/'+x+'.md')),'utf8')
const api=await main('docs/loading/tips.mjs')
const bank=loadingBank(api,source('herne'),source('pracovne'))
const complete={run:'z',screen:1,present:cast,stage:15,wins:15,credits:true,unlocked:map.map(t=>t.id),
 features:{pairs:true,mastery:true,book:true},seenMechanics:['overtime','attendance','finding','sealPeace','keyLimit']}
test('300 rôznych tipov, dva úplné cykly a obnovenie bez losovania',()=>{
 let state
 assert.equal(new Set(bank.flat().map(x=>x.text)).size,300)
 for(let cycle=0;cycle<2;cycle++){
  const sets=[new Set(),new Set()]
  for(let i=1;i<=150;i++){
   const c={...complete,screen:cycle*150+i}
   state=openTips(api,bank,c,state,()=>.4)
   const restored=openTips(api,bank,c,JSON.parse(JSON.stringify(state)),()=>assert.fail())
   assert.deepEqual(restored,state)
   assert.deepEqual(tipView(state).items.map(x=>x.title),['Herný tip','Tip, ktorý ti v hre nijak nepomôže'])
   state.texts.forEach((v,j)=>sets[j].add(v))
  }
  assert.deepEqual(sets.map(s=>s.size),[150,150])
 }
})
test('Po pripravení len tlačidlo Pokračovať, staré kliknutie bez účinku',()=>{
 const state=openTips(api,bank,complete)
 const press={run:'z',screen:1,type:'button',label:'Pokračovať'}
 assert.equal(loadingEvent(state,press),state)
 const ready=loadingEvent(state,{...press,type:'ready'})
 for(const x of [{type:'timeout'},{screen:2},{label:'Ďalej'},{type:'tap'},{run:'a'}])
  assert.equal(loadingEvent(ready,{...press,...x}),ready)
 const left=loadingEvent(ready,press)
 assert.equal(tipView(left),null)
 assert.equal(loadingEvent(left,press),left)
})
test('Sedem trás, kapitoly a nedostupné mechaniky',()=>{
 for(const first of cast.slice(3))for(let stage=1;stage<=15;stage++){
  const present=roster(first,stage-1)
  let s
  for(let screen=1;screen<=155;screen++){
   const c={...complete,present,screen,stage,wins:stage-1,credits:false,seenMechanics:[],features:{},unlocked:[]}
   s=openTips(api,bank,c,s,()=>0)
   const item=bank[0].find(x=>x.text===s.texts[0])
   if(typeof item.gate==='string')assert.ok(present.includes(item.gate))
   else assert.ok(item.gate<=stage-1)
   assert.ok(!(item.index>=96||item.index>=41&&item.index<=50||item.index>=91))
  }
 }
})
