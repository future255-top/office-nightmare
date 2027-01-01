import test from 'node:test'
import assert from 'node:assert/strict'
import * as deps from './fixture3.mjs'
import {series,replay} from './routes3.mjs'
import {pages} from './.inputs/mp3/docs/content/kitchen-story/pace.mjs'
import {integrations} from './bridge3.mjs'
import {documents} from './documents.mjs'
import {empty,fresh,install} from './campaign.mjs'
import {memory} from './storage.mjs'
import {submit} from './autosave.mjs'
import {validateRoot,pack,unpack} from './transfer.mjs'
import {preview,restorePoint} from './recovery.mjs'
const {K,S,C}=deps
const api=integrations({...deps,pages}),{codecs}=api
for(const retry of [false,true])test('Firewall to Archivist / retries '+retry,async()=>{
 const run=[...series()].find(x=>x.seed===(retry?40002:40001)&&x.rescue==='elixir'&&x.policy==='steady')
 const section=run.rows.filter(x=>x.stage>=8&&x.stage<=11)
 assert.deepEqual(section.filter(r=>r.win).map(r=>r.boss),[8,9,11,10])
 assert.equal(section.filter(r=>!r.win).length>=2,retry)
 assert.equal(section.some(r=>r.power==='hex'),retry)
 const doc=documents.find(d=>d.kitchen?.visit===3)
 let safe,kpi
 const result=replay(run,{hook({stage,act,room}){
   if(stage!==9)return
   act('talk',{id:K.view(room).talks[0].id})
   act('dismiss')
   act('chapter',{id:K.nextChapter(room,'chronos').id})
   let reading=act('next')
   const saved=K.restore(K.save(reading))
   assert.ok(saved.active)
   assert.deepEqual(saved.cursor,reading.cursor)
   assert.deepEqual(K.step(saved,{type:'next'}),act('next'))
   reading=K.step(saved,{type:'next'})
   while(reading.active)reading=act('next')
   act('inspect',{object:doc.kitchen.object})
   act('document',{object:doc.kitchen.object})
   assert.deepEqual(act('document',{object:doc.kitchen.object}).events,[])
   act('difficulty',{value:C.contracts[0]})
   assert.deepEqual(act('difficulty',{value:C.contracts[0]}).events,[])
 },inspect(x){
   if(x.story.stage===9&&x.type==='leave')safe=x
   if(x.story.stage===10&&x.type==='select'&&!kpi)kpi=x
 }})
 assert.deepEqual(result.profile.documents,[doc.id])
 assert.equal(result.profile.log.filter(e=>e.type==='difficulty').length,1)
 const id=safe.story.id,first=fresh(id,C.contracts[1],safe.story.rescued)
 const base=install(empty(),1,first)
 function join({story,room}){
   const s={...first,chapter:story.stage,rescued:story.rescued,team:room.team,owned:room.owned,equipped:room.equipped,
     kitchen:K.save(room),difficulty:room.difficulty,lowest:room.lowest}
   s.story=api.story(s,story)
   return s
 }
 base.profile=safe.profile
 const slot=base.slots[0]
 slot.current=join(kpi)
 slot.previous=slot.kitchen=join(safe)
 const db=memory(unpack(empty(),pack(validateRoot(base,codecs)),codecs))
 const cmd={id:'bonus',time:1,expected:0,run:id,slot:1,kind:'reward',claim:'once',confirmed:true}
 await submit(db,cmd,state=>({state}),codecs)
 for(const target of ['previous','kitchen']){
   const plan=preview(await db.read(),1,target,codecs)
   await restorePoint(db,plan,{confirm:true,id:target,time:2},codecs)
   const restored=validateRoot(await db.read(),codecs)
   assert.deepEqual(restored.profile,base.profile)
   assert.deepEqual(restored.slots[0].current.claims,['once'])
   await assert.rejects(submit(db,{...cmd,id:'other',expected:restored.revision},state=>({state}),codecs),/CLAIMED/)
 }
 const s=(await db.read()).slots[0].current
 const x=K.restore(s.kitchen)
 assert.equal(x.phase,'room')
 assert.ok(x.team.includes('aurora')&&x.found.includes(doc.id))
 const y=S.restoreStory(s.story.ks)
 const z=S.advanceStory(y,{revision:y.log.length,type:'exit',snapshot:K.save(K.step(x,{type:'leave'}))})
 assert.equal(z.stage,10)
})
