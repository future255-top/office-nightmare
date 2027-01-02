import test from 'node:test'
import assert from 'node:assert/strict'
import * as deps from './fixture3.mjs'
import {pages} from './.inputs/mp3/docs/content/kitchen-story/pace.mjs'
import {route} from './.inputs/mp3/docs/content/kitchen-story/rescues.mjs'
import {integrations} from './bridge3.mjs'
import {empty,fresh,install,validateState} from './campaign.mjs'
import {memory} from './storage.mjs'
import {submit} from './autosave.mjs'
const {S,BD,C}=deps
const api=integrations({...deps,pages})
const cmd={confirmed:true,run:'run',id:'select',slot:1,time:1,expected:0}
test('KS/1 line and BD18 round trip together in ON/1',async()=>{
 const s=fresh('run',C.contracts[1],route('hex'))
 s.story=api.story(s,S.startStory('run','hex'))
 const db=memory(install(empty(),1,s,api.codecs))
 await api.step(db,cmd,{type:'select',team:s.team,revision:0})
 const state=async()=>validateState((await db.read()).slots[0].current,api.codecs)
 const start=S.restoreStory((await state()).story.ks)
 await api.step(db,{...cmd,id:'line',expected:1},{type:'next',id:S.current(start).scene.id,revision:1})
 const x=S.restoreStory((await state()).story.ks)
 assert.equal(S.current(x).scene.index,1)
 const cfg={campaignId:'run',battleId:'run:1:1',party:s.team,boss:'hydra',attempt:1,mode:'story',seed:7}
 const d=BD.dialogueBridge(cfg)
 assert.equal(d.status().fault,null)
 await submit(db,{...cmd,id:'bd',expected:2,kind:'dialogue'},state=>({state:{...state,dialogue:d.save()}}),api.codecs)
 const t=JSON.parse(JSON.stringify(await state()))
 assert.deepEqual(api.resume(t.dialogue).save(),t.dialogue)
 assert.deepEqual(S.current(S.restoreStory(t.story.ks)),S.current(x))
 for(const corrupt of [z=>z.story.page=99,z=>z.story.ks+='!',z=>z.dialogue.cursor=7,z=>z.chapter=2]){
   const z=structuredClone(t);corrupt(z);assert.throws(()=>validateState(z,api.codecs))
 }
})
test('ON/1 links live B11.1, KS/1 and BD18 despite different battle ID syntax',async()=>{
 const {P}=deps
 const {v21Battle}=await import('./campaign.mjs')
 const {pack,unpack}=await import('./transfer.mjs')
 const {action,context}=await import('./.inputs/mp3/v2/live/combat.mjs')
 const p=P.next(P.next(P.choose(P.next(P.fresh(undefined,C.contracts[2])),'Hex',47)))
 const s=fresh('run',p.difficulty,route('hex'))
 s.team=P.partyFor(p).map(x=>x.toLowerCase())
 let x=S.advanceStory(S.startStory('run','hex'),{type:'select',team:s.team,revision:0})
 // Short page width makes the second page deterministic on this fixture.
 const narrow=integrations({...deps,pages:t=>pages(t,16)})
 let seen=false
 while(S.current(x).scene){
   const {line,id}=S.current(x).scene
   if(line.text.length>16){
     s.story=narrow.story(s,x,1)
     const copy=unpack(empty(),pack(install(empty(),1,s,narrow.codecs)),narrow.codecs)
     assert.equal(copy.slots[0].current.story.page,1)
     seen=true
   }
   x=S.advanceStory(x,{type:'next',id,revision:x.log.length})
 }
 assert.ok(seen)
 s.story=api.story(s,x)
 s.battle=v21Battle(p,'try1')
 s.dialogue=BD.dialogueBridge({...S.combatLink(x),campaignId:s.run,seed:9}).save()
 const db=memory(install(empty(),1,s,api.codecs))
 await submit(db,{...cmd,kind:'card'},state=>{
   const live=state.battle.payload
   const frame=action(context(live.run),live.run.s,'u')
   const path=P.saveTurn(live,{...live.run,s:frame.after})
   const d=api.resume(state.dialogue)
   const view=b=>({team:s.team.map((id,i)=>({id,hp:b.life[i],max:p.run.s.life[i],shield:b.sh[i]})),boss:b.boss,maxBoss:p.run.s.boss,ward:b.ward})
   d.accept({battleId:S.current(x).battle,source:'commit',model:1,turn:1,phase:1,seq:1,
     steps:[{confirmed:true,action:'card',actor:s.team[frame.owner],before:view(live.run.s),after:view(frame.after)}]})
   state.dialogue=d.save()
   state.battle=v21Battle(path,'try1')
   return {state}
 },api.codecs)
 const root=await db.read()
 const next=unpack(empty(),pack(root),api.codecs).slots[0].current
 assert.equal(api.resume(next.dialogue).status().seq,1)
 assert.equal(next.story.ks,s.story.ks)
 assert.equal(next.battle.rng,next.battle.payload.run.s.rng)
 assert.ok(next.battle.payload.run.s.e<p.run.s.e)
 assert.deepEqual(next,JSON.parse(JSON.stringify(root.slots[0].current)))
})
