import test from 'node:test'
import assert from 'node:assert/strict'
import {journal,archive,respond,resume,nextText} from './journal5.mjs'
import {main,mp,path as p,api} from './reference4.mjs'
import {route,memory} from './route5.mjs'
import {confirmed} from './source5.mjs'
import {project} from './flow5.mjs'
import {knowledge,tipsFor,tipView,loadingEvent} from './return5.mjs'
const tips=await main('docs/loading/tips.mjs')
const {createProfile,importProfile,exportProfile}=await mp('profile')
const restore=s=>resume(JSON.stringify(s),s.run,s.seq)
test('KS59 · malá zásoba, nulový výber a dvojica po obnove',()=>{
 const s={...journal('a'),stage:1,present:['ember'],rescued:[]}
 const tiny=[[{text:'A',gate:0},{text:'B',gate:0}],[{text:'C',gate:0}]]
 const one=tipsFor(tips,tiny,s,1,undefined,()=>0)
 const same=tipsFor(tips,tiny,s,1,structuredClone(one),()=>assert.fail())
 assert.deepEqual(one,same)
 const repeat=tipsFor(tips,tiny,{...s,epoch:1},1,one,()=>0)
 assert.notEqual(repeat.run,one.run)
 assert.equal(loadingEvent(repeat,{...one,type:'ready'}),repeat)
 const two=tipsFor(tips,tiny,s,2,one,()=>0)
 assert.deepEqual(two.texts,['B','C'])
 const empty=tipsFor(tips,[[{text:'Tajné',gate:5}],[]],s,3,two)
 assert.equal(tipView(empty).items.length,2)
 assert.ok(!empty.texts.includes('Tajné'))
 const ready=loadingEvent(empty,{...empty,type:'ready'})
 assert.equal(loadingEvent(ready,{...ready,type:'timeout'}),ready)
 assert.ok(loadingEvent(ready,{...ready,type:'button',label:'Pokračovať'}).closed)
})
test('KS59 · odomknutia pri návrate, duplicitný krok a nová kampaň s MP52',()=>{
 let j=journal('ks59')
 function observe(x){
  j=project(api,restore(j),x)
  while(nextText(j)){
   const t=nextText(j)
   const r=restore(j)
   assert.deepEqual(nextText(r),t)
   j=respond(r,t.status==='available'?'offer':'next')
  }
 }
 const {db,s,seq}=route(1,'Elixir',observe)
 assert.ok(j.known.includes('09b'))
 const pending=p.previewKitchenReturn(db)
 assert.deepEqual(pending.lost.victories,[4,5,6])
 const no=confirmed(api,db,s,()=>p.confirmKitchenReturn(db,pending,false))
 assert.equal(project(api,j,no),j)
 assert.deepEqual(p.readSave(db),s)
 const other=memory(s)
 const second=confirmed(api,other,s,()=>p.commitKitchen(other,s,['enter']))
 assert.equal(project(api,j,{...second,seq:seq+1}).room.visit,2)
 const x=confirmed(api,db,s,()=>p.confirmKitchenReturn(db,p.previewKitchenReturn(db),true))
 observe({...x,seq:seq+1})
 assert.equal(j.room.visit,1)
 assert.equal(j.epoch,1)
 assert.equal(nextText(j),null)
 assert.ok(!archive(j).includes('09b')&&j.profile.archive.includes('09b'))
 assert.equal(x.p.claims.length,2)
 assert.equal(confirmed(api,db,s,()=>p.commitKitchen(db,s,['enter'])),null)
 assert.equal(p.commitKitchen(db,s,['enter']),null)
 const profile=importProfile(exportProfile(createProfile()))
 const next=journal('other',j.profile)
 assert.deepEqual(knowledge(next,profile).visible,[])
 assert.equal(knowledge(j,profile).people.length,6)
 assert.equal(knowledge(j,{...profile,documents:['DOC-01']}).notices.length,0)
})
