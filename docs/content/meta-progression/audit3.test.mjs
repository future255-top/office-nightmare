import test from 'node:test'
import assert from 'node:assert/strict'
import * as deps from './fixture3.mjs'
import {series,replay} from './routes3.mjs'
import {pages} from './.inputs/mp3/docs/content/kitchen-story/pace.mjs'
import {route} from './.inputs/mp3/docs/content/kitchen-story/rescues.mjs'
import {confirmedFrame} from './.inputs/mp3/docs/content/combat-dialogues/adapter.mjs'
import {integrations} from './bridge3.mjs'
import {empty,fresh,install} from './campaign.mjs'
import {memory} from './storage.mjs'
import {submit} from './autosave.mjs'
import {commit} from './profile.mjs'
import {kitchenStep} from './ks9.mjs'
import {drain} from './delivery.mjs'
import {pack,unpack} from './transfer.mjs'
import {archive} from './archive.mjs'
import {recipes,card} from './catalog.mjs'
const {K,S,C}=deps
test('BD18 coverage probe for every internal recipe ID',()=>{
 const absent=[]
 for(const {id,cards} of recipes){
   const actors=cards.map(k=>card(k).heroId)
   const party=[...new Set([...actors,'aegis','chronos','ember'])].slice(0,3)
   const cfg={party,boss:'keeper',battleId:'case'}
   const before={team:party.map(id=>({id,hp:20,max:30,shield:0})),boss:120,maxBoss:136,ward:0}
   const frame=confirmedFrame(cfg,{source:'commit',model:2,battleId:'case',turn:2,phase:1,seq:1,
     steps:[{confirmed:true,action:'card',actor:actors.at(-1),before,after:before,recipes:[id]}]})
   if(!frame.events.some(e=>['combo','triple'].includes(e.type)))absent.push(id)
 }
 assert.deepEqual(absent,Array.from({length:30},(_,i)=>56+i))
})
test('observed terminal protocol and KS one cue per attempt',()=>{
 const run=series().next().value
 const [lost,won]=run.rows.filter(x=>x.phase3)
 assert.deepEqual(lost.obs.timeline,[{kind:'resolved',continued:false}])
 assert.deepEqual(won.obs.timeline.map(x=>x.kind),['interrupted','resolved','interrupted'])
 const {story}=replay(run)
 const log=story.log
 assert.equal(log.filter(c=>c.type==='protocol').length,1)
 let s=S.startStory(story.id,story.first)
 for(const x of log){
   if(s.protocolSeen&&S.current(s).battle){
     assert.throws(()=>S.advanceStory(s,{revision:s.log.length,type:'protocol',outcome:'resolved',battle:S.current(s).battle}))
     return
   }
   s=S.advanceStory(s,x)
 }
 assert.fail('missing protocol')
})
test('all KS commands through ON/1, C2, shared outbox, import and archive',async()=>{
 const api=integrations({...deps,pages}),{codecs}=api
 const run=series().next().value
 const {story,profile}=replay(run,{preview:true})
 const initial=fresh(story.id,C.contracts[1],route(story.first))
 initial.story=api.story(initial,S.startStory(story.id,story.first))
 const db=memory(install(empty(),1,initial,codecs))
 let n=0,kitIndex=0
 const cmd=async()=>({run:story.id,id:'step'+ ++n,confirmed:true,slot:1,time:n,expected:(await db.read()).revision})
 const flush=()=>drain(db,1,story.id)
 for(const action of story.log){
   if(action.type==='exit'){
     const room=K.restore(action.snapshot)
     for(const a of room.history.slice(kitIndex)){
       if(a.type==='enter')await submit(db,{...await cmd(),kind:'equipment'},state=>({state:{...state,owned:a.updates}}),codecs)
       await kitchenStep(db,await cmd(),a,K,codecs)
       await flush()
     }
     kitIndex=room.history.length
   }
   const decision=await cmd()
   await api.step(db,decision,action)
   assert.ok((await api.step(db,decision,action)).duplicate)
   await flush()
 }
 const root=await db.read(),copy=unpack(empty(),pack(root),codecs)
 assert.deepEqual(copy.slots,root.slots)
 assert.deepEqual(copy.profile,root.profile)
 assert.deepEqual(root.profile.achievements,profile.achievements)
 assert.equal(archive(root.profile).bosses.length,15)
 assert.equal(root.profile.metrics.noUlt,undefined)
 assert.deepEqual(S.current(S.restoreStory(copy.slots[0].current.story.ks)),S.current(story))
 const e=root.profile.log.find(x=>x.type==='clear')
 assert.ok(commit(root.profile,e).duplicate)
 assert.throws(()=>commit(root.profile,{...e,boss:'keeper'}))
})
test('replay after C2 uses a different party without replacing original clear',()=>{
 const api=integrations({...deps,pages})
 const root=install(empty(),1,fresh('again',C.contracts[1],route('hex')))
 const e={type:'clear',key:'again/clear/1',slot:1,run:'again',mode:'campaign',stage:1,first:'hex',boss:'hydra',
   team:['aegis','chronos','ember'],difficulty:C.contracts[1]}
 assert.throws(()=>commit(root.profile,{...e,team:['hex','aegis','chronos']}))
 root.profile=commit(root.profile,e).profile
 api.codecs.enqueue(root,1,[{...e,team:[...e.team].reverse()}])
 assert.deepEqual(root.slots[0].pending,[])
 assert.equal(root.profile.log.length,2)
})
test('ON/1 stores the actual stage-seven mastery branch before kitchen three',async()=>{
 const {validateState,unlockCards}=await import('./campaign.mjs')
 const row=series().next().value.rows.find(r=>r.stage===7&&r.win)
 const [key,branch]=row.earned.split(':')
 const {cards}=await import('./catalog.mjs')
 const id=cards.find(c=>c.key===key).id
 const s=fresh('branch',C.contracts[1],route('elixir'))
 s.chapter=7
 s.rescued=s.route.slice(0,6)
 for(const h of s.rescued)unlockCards(s.owned,s.equipped,h)
 s.owned[id]={tier:'III',branch}
 assert.equal(validateState(s).owned[id].branch,'B')
 assert.throws(()=>validateState({...s,chapter:6}))
})
