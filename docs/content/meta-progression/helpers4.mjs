import assert from 'node:assert/strict'
import * as deps from './fixture4.mjs'
import {opening4,pathOf} from './opening4.mjs'
import {empty,install,validateState} from './campaign.mjs'
import {memory} from './storage.mjs'
import {drain} from './delivery.mjs'
import {pack,unpack} from './transfer.mjs'
import {hydraSteps,keeperSteps} from './.inputs/mp4/v2/live/replay.mjs'
export const api=opening4(deps)
export const play=(op,aim=0)=>({type:'play',op,aim})
export const advance={type:'advance'}
export const reward=(stage,key,team=0)=>({type:'reward',stage,key,team})
export const options=(i=1,first='Elixir',seed=47)=>({first,seed,difficulty:deps.C.contracts[i]})
export const hydra=[...hydraSteps,'d'].map(k=>play(k))
export const keeperSub=keeperSteps.map(k=>play(k))
// Only public inputs for the three winning lines on deal 47 from test-inbox-opening.
export const keeper=[
 'v d r h w end !2 a end r h v w p end u a end r h p v w end a u',
 'v d r h w end p !0 end v1 w u end p g r d a end u a end g d r p a end w v a end r g d h end a h end',
 'v d r h w end p !0 end v1 w u end p g r d a end u a end g d r p a end w v2 a end r g d h end w u'
].map(line=>line.split(' ').map(k=>/^v[12]$/.test(k)?play('v',+k[1]):play(k)))
export function session(opt=options(),run='trial',implementation=api){
 const db=memory(install(empty(),1,implementation.create(run,opt),implementation.codecs))
 return connect(db,1,implementation)
}
export function connect(db,slot,implementation=api){
 const state=async()=>validateState((await db.read()).slots[slot-1].current,implementation.codecs)
 const path=async()=>pathOf(await state())
 async function act(a,observe){
   const {revision,slots}=await db.read()
   const run=slots[slot-1].current.run
   const cmd={confirmed:true,slot,run,id:'a'+revision,time:revision,expected:revision}
   const r=await implementation.step(db,cmd,a,observe)
   assert.equal(r.duplicate,false)
   await drain(db,slot,run)
   return cmd
 }
 async function until(phase){
   for(let i=0;i<8;i++){
     if((await path()).phase===phase)return
     await act(advance)
   }
   assert.fail(phase)
 }
 async function fight(list){
   const {phase}=await path()
   for(const a of list){
     if((await path()).phase!==phase)break
     await act(a)
   }
 }
 const reload=async()=>{
   const before=await db.read()
   const root=unpack(empty(),pack(before),implementation.codecs)
   root.revision=before.revision
   assert.deepEqual(root,before)
   return connect(memory(root),slot,implementation)
 }
 return {db,state,path,act,until,fight,reload}
}
export async function through(i,first='Elixir',stop=2,sub=false){
 const h=session(options(i,first))
 await h.fight(hydra)
 await h.until('prize1')
 if(stop===0)return h
 await h.act(reward(1,i&&!sub?'v':'a',+sub))
 await h.act(advance)
 if(stop===1)return h
 await h.fight(sub?keeperSub:keeper[i])
 await h.until('prize2')
 if(stop===2)await h.act(reward(2,'C',+sub))
 return h
}
