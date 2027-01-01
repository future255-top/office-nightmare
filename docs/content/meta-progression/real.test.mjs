import test from 'node:test'
import assert from 'node:assert/strict'
import {empty,fresh,install,readSlot,v21Battle,v21Check} from './campaign.mjs'
const Path=await import('./.inputs/engine/v2/campaign/path.mjs')
const Combat=await import('./.inputs/engine/v2/live/combat.mjs')
const opening=()=>Path.next(Path.next(Path.choose(Path.next(Path.fresh()),'Elixir',77)))
function fromPath(p){
 const s=fresh('real','Pracovný deň',p.route.map(n=>n.toLowerCase()))
 s.team=Path.partyFor(p).map(n=>n.toLowerCase())
 s.battle=v21Battle(p,'initial')
 return s
}
const codecs={battle:v21Check(Path)}
test('MP14 · real v21 board, RNG, hand, card and next turn',()=>{
 const p=opening(),s=fromPath(p)
 const root=install(empty(),1,s,codecs)
 const b=JSON.parse(JSON.stringify(readSlot(root,1))).current.battle
 assert.ok(codecs.battle(b,s))
 const next=p=>{
   const ctx=Combat.context(p.run),x=p.run.s
   const k=x.hand.find(k=>Combat.usable(ctx,x,k))
   const a=Combat.action(ctx,x,k,0)
   assert.ok(a)
   return Combat.action(ctx,a.after,"end").after
 }
 assert.deepEqual(next(p),next(b.payload))
 b.rng++
 assert.ok(!codecs.battle(b,s))
})
import {memory} from './storage.mjs'
import {submit} from './autosave.mjs'
test('MP15 · v21 confirmed card, only one debit after lost acknowledgement',async()=>{
 const db=memory(install(empty(),1,fromPath(opening()),codecs))
 const c={slot:1,run:'real',id:'paid',kind:'card',expected:0,time:1,confirmed:true}
 let calls=0
 const play=state=>{
   const p=state.battle.payload,ctx=Combat.context(p.run),s=p.run.s
   const k=s.hand.find(k=>Combat.usable(ctx,s,k)&&['a','w','v','u','g'].includes(k))
   const {after}=Combat.action(ctx,s,k)
   assert.ok(after.e<s.e)
   state.battle=v21Battle(Path.saveTurn(p,{...p.run,s:after}),'initial')
   calls++
   return {state}
 }
 db.failOnce('after')
 await assert.rejects(submit(db,c,play,codecs),/FAULT_after/)
 assert.ok((await submit(db,c,play,codecs)).duplicate)
 assert.equal(calls,1)
})
import {inspectV21} from './legacy.mjs'
test('MP17 · original v21 primary, mirror, safe and unknown version',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
 const p=opening()
 assert.ok(Path.writeSave(storage,p))
 const original=JSON.stringify(p)
 for(const key of [Path.checkpoint,Path.checkpoint+':backup',Path.safeCheckpoint]){
   const before=[...map]
   const x=inspectV21(Path,storage)
   assert.equal(x.source.run.s.rng,p.run.s.rng)
   assert.equal(x.phase,'hydra')
   assert.deepEqual([...map],before)
   map.set(key,'broken')
 }
 assert.throws(()=>inspectV21(Path,storage))
 map.set(Path.checkpoint,original.replace('"v":21','"v":22'))
 assert.throws(()=>inspectV21(Path,storage))
})
import * as K from './.inputs/ks/kitchen.mjs'
import {campaign} from './.inputs/engine/docs/simulations/b8-campaign/campaign15.mjs'
import {ks9,kitchenStep} from './ks9.mjs'
import {delivery,drain} from './delivery.mjs'
import {preview,restorePoint} from './recovery.mjs'
import {heroes} from './catalog.mjs'
import {bossAt,unlockCards} from './campaign.mjs'
import {defaultDeck} from './archive.mjs'
import {fullHP} from './battle.mjs'
import {documents} from './documents.mjs'
import {unpack,pack} from './transfer.mjs'

const route=heroes.slice(3).map(h=>h.id)
function b10(){
 return campaign(40001,'elixir',false,'none',.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,
   rewards:true,d2:true,d3:true,relief:1,master:'mixed',d4:{policy:'steady',powers:true,shield:12,sweep:false}})
}
test('MP19 · real B10 → KS9, 4 visits, all attachments and resume',async()=>{
 const trace=b10()
 assert.ok(trace.won&&trace.rows.every(r=>!r.limit))
 const db=memory(install(empty(),1,fresh('ks','Pracovný deň',route)))
 const wins=Object.fromEntries(heroes.map(h=>[h.id,0]))
 const sequence=[]
 let serial=0
 const command=async()=>({run:'ks',slot:1,id:'ks'+ ++serial,time:serial,confirmed:true,expected:(await db.read()).revision})
 const state=async()=>K.restore((await db.read()).slots[0].current.kitchen)
 const act=async(type,attrs={})=>{
   const c=await command(),action={type,...attrs}
   const x=await kitchenStep(db,c,action,K)
   if(type==='difficulty'||type==='document')assert.ok((await kitchenStep(db,c,action,K)).duplicate)
   await drain(db,1,'ks')
   return x.output
 }
 for(const r of trace.rows.filter(r=>r.win)){
   const {stage,team}=r
   const c=await command()
   for(const id of team)wins[id]++
   // B10 gives outcomes, teams, turns and final HP only. The additional profile
   // inputs here are fixtures, never infer achievement eligibility from this log.
   await submit(db,{...c,kind:'result'},s=>{
     s.chapter=stage
     s.team=team
     s.rescued=route.slice(0,stage)
     for(const id of s.rescued)unlockCards(s.owned,s.equipped,id)
     r.life.forEach((hp,i)=>Object.assign(s.health[team[i]],{hp,down:hp===0}))
     const setup={boss:bossAt(stage),team,deck:defaultDeck(team),difficulty:s.difficulty}
     const result={outcome:'win',hp:r.life,start:fullHP(team),turns:r.turns,energy:Array(r.turns).fill(5),
       plays:[],ults:[],combos:[],finish:'other',breaks:[],healing:0,penalties:0}
     return {state:s,events:[{type:'battle',slot:1,run:'ks',attempt:c.id,mode:'campaign',key:c.id,setup,result}]}
   },ks9(K))
   await drain(db,1,'ks')
   if(stage>=8&&stage<=10)sequence.push(bossAt(stage))
   if(stage>12||stage%3)continue
   const visit=stage/3
   await act('enter',{team,win:stage,rescued:route.slice(0,stage),wins:{...wins},salt:7})
   if(stage===9)sequence.push('kitchen')
   await act('skip')
   await act('talk',{id:K.view(await state()).talks[0].id})
   await act('dismiss')
   await act('chapter',{id:K.nextChapter(await state(),'chronos').id})
   await act('next')
   const midway=await state()
   assert.ok(midway.active)
   const recovered=unpack(empty(),pack(await db.read()),ks9(K))
   assert.deepEqual(K.restore(recovered.slots[0].current.kitchen),midway)
   await act('pause')
   await act('chapter',{id:midway.active})
   assert.deepEqual((await state()).cursor,midway.cursor)
   while((await state()).active)await act('next')
   for(const d of documents.filter(x=>x.kitchen?.visit===visit)){
     const {object}=d.kitchen
     await act('inspect',{object})
     await act('document',{object})
     assert.deepEqual(await act('document',{object}),[])
   }
   const value='Home Office'
   await act('difficulty',{value})
   assert.deepEqual(await act('difficulty',{value}),[])
   await act('difficulty',{value:'Pracovný deň'})
   if(stage>=9)await act('team',{team:trace.rows.find(x=>x.stage===stage+1).team})
   await act('leave')
 }
 assert.deepEqual(sequence,['Firewall','auditor','kitchen','KPI'])
 const root=await db.read()
 assert.equal(root.profile.documents.length,12)
 assert.equal(root.profile.log.filter(e=>e.type==='difficulty').length,8)
 assert.equal(root.profile.runs[0].lowest,0)
 assert.deepEqual((await state()).notes,['chronos'])
 assert.equal((await state()).bonuses.length,2)
 const plan=preview(root,1,'kitchen',ks9(K))
 await restorePoint(db,plan,{confirm:true,id:'reopen',time:999},ks9(K))
 assert.equal((await state()).phase,'room')
 assert.equal((await state()).bonuses.length,2)
 assert.deepEqual((await db.read()).profile,root.profile)
})
