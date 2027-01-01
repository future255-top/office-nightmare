import test from 'node:test'
import assert from 'node:assert/strict'
import {session,options,through,api} from './helpers4.mjs'
import {C,P} from './fixture4.mjs'
import {fresh,validateState} from './campaign.mjs'
test('MP39 D5 + V3 on all contracts, prior discoveries, legacy ON/1',async()=>{
 for(const [i,d] of C.contracts.entries()){
   const h=session({...options(i),previous:{campaignNo:2,discoveries:[1,46]}})
   const p=await (await h.reload()).path()
   assert.ok(p.mastery&&p.run.v3&&p.edition==='D5')
   assert.equal(p.difficulty,d)
   assert.deepEqual(p.discoveries,[1,46])
   assert.equal(p.campaignNo,3)
   const old=fresh('legacy',d,(await h.state()).route)
   assert.equal(validateState(old,api.codecs),old)
 }
})
test('MP39 full rewarded Path plus selection and immutable entry',async()=>{
 const h=await through(1)
 const p=await h.path()
 assert.equal(p.phase,'done')
 const team=P.inboxTeams(p)[0]
 await h.act({type:'inbox',team,inactive:{}})
 const x=await (await h.reload()).path()
 assert.equal(x.phase,'inboxOpening')
 assert.deepEqual(P.inboxEntry(x),P.inboxEntry(await h.path()))
})
