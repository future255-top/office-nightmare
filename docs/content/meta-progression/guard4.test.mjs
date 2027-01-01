import test from 'node:test'
import assert from 'node:assert/strict'
import {P} from './fixture4.mjs'
import {api,through,reward,advance,play,session,options} from './helpers4.mjs'
import {preview,restorePoint} from './recovery.mjs'
async function back(h,target,id){
 const plan=preview(await h.db.read(),1,target,api.codecs)
 await restorePoint(h.db,plan,{confirm:true,id,time:200},api.codecs)
 return h.reload()
}
test('MP51 checkpoint cannot resurrect a spent reward or undo an explicit swap',async()=>{
 let h=await through(1,'Elixir',0)
 await h.act(reward(1,'v'))
 h=await back(h,'previous','restore1')
 assert.equal((await h.path()).phase,'04a')
 await h.act(advance)
 await h.act({type:'exchange',slot:3})
 h=await back(h,'previous','restore2')
 assert.equal(P.openingHand(await h.path()),null)
 assert.equal((await h.path()).run.exchange,3)
 await assert.rejects(h.act({type:'exchange',slot:4}))
})
test('MP51 implicit keep and monotone discoveries',async()=>{
 let h=await through(1,'Elixir',1)
 await h.act(play('d'))
 h=await back(h,'opening','keep')
 assert.equal((await h.path()).run.exchange,null)
 assert.equal(P.openingHand(await h.path()),null)
 const x=session(options(1,'Hex',3))
 for(const k of ['g','p','a'])await x.act(play(k))
 const root=await x.db.read()
 assert.throws(()=>preview(root,1,'opening',api.codecs),/OLDER_DECISION/)
 assert.deepEqual((await x.path()).discoveries,[10,46])
})
import {pack,unpack} from './transfer.mjs'
import {empty} from './campaign.mjs'
test('MP51 valid engine snapshot with a conflicting ON/1 receipt fails on a fresh device',async()=>{
 const h=await through(1)
 const root=await h.db.read()
 const r=root.slots[0].receipts.find(r=>r.kind==='reward')
 r.intent=JSON.stringify(reward(1,'a'))
 assert.throws(()=>unpack(empty(),pack(root),api.codecs),/REWARD_CONFLICT/)
})
