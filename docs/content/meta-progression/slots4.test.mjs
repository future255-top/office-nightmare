import test from 'node:test'
import assert from 'node:assert/strict'
import {empty,install} from './campaign.mjs'
import {memory} from './storage.mjs'
import {connect,api,options,hydra,play,advance,reward} from './helpers4.mjs'
import {Live} from './fixture4.mjs'
import {retireSlot} from './slots4.mjs'
import {pack,unpack} from './transfer.mjs'
test('MP43 three alternating slots across two battles and isolated retirement',async()=>{
 let root=empty()
 for(let i=0;i<3;i++)root=install(root,i+1,api.create('run'+i,options(i)),api.codecs)
 const db=memory(root)
 const slots=[1,2,3].map(n=>connect(db,n))
 async function isolated(i,action){
   const before=await db.read()
   await slots[i].act(action)
   const after=await db.read()
   for(let j=0;j<3;j++)if(i!==j)assert.deepEqual(before.slots[j],after.slots[j])
 }
 for(const a of hydra)for(let i=2;i>=0;i--)
   if((await slots[i].path()).phase==='hydra')await isolated(i,a)
 for(const i of [1,2,0]){
   await slots[i].until('prize1')
   await isolated(i,reward(1,'a',i))
   await isolated(i,advance)
   await isolated(i,{type:'exchange',slot:i})
 }
 for(let round=0;round<2;round++)for(const i of [2,0,1]){
   if(i<=round)continue
   while(Live.outcome((await slots[i].path()).run.s)==='active')await isolated(i,play('end'))
   await isolated(i,{type:'retry'})
 }
 await isolated(0,play('d'))
 const final=await db.read()
 const a=final.slots.map(r=>r.current)
 assert.equal(new Set(a.map(x=>x.team.join())).size,3)
 assert.equal(new Set(a.map(x=>x.difficulty)).size,3)
 assert.equal(new Set(a.map(x=>x.battle.rng)).size,3)
 assert.deepEqual(a.map(s=>s.battle.payload.run.attempt),[0,1,2])
 assert.deepEqual(final.profile.achievements,['ACH-01'])
 assert.deepEqual(unpack(empty(),pack(final),api.codecs).slots,final.slots)
 const op={slot:2,run:'run1',expected:final.revision,confirm:true}
 await assert.rejects(retireSlot(db,{...op,run:'run0'}))
 assert.throws(()=>retireSlot(db,{...op,confirm:false}))
 await retireSlot(db,op)
 await assert.rejects(retireSlot(db,op))
 const copy=unpack(empty(),pack(await db.read()),api.codecs)
 assert.deepEqual(copy.slots,[final.slots[0],null,final.slots[2]])
 assert.deepEqual(copy.profile.slots,['run0',null,'run2'])
 assert.deepEqual(copy.profile.achievements,final.profile.achievements)
 assert.deepEqual(copy.profile.runs,final.profile.runs)
})
