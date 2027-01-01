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
