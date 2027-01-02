import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,cloneJSON,command,load,memory,path,pick,state} from './meeting6.mjs'
import {cards} from './catalog.mjs'
for(const i of [0,1,2])test('all offers independently, only one receipt '+i,async()=>{
 const root=load('free7'+i),offers=P.meetingRewards(path(root)),cmd=command(root)
 assert.equal(offers.length,[12,14,12][i])
 assert.deepEqual(new Set(offers.map(x=>x.branch??x.tier)),new Set(['II','A','B']))
 for(const choice of offers){
   const {text,...identity}=choice,db=memory(root)
   const result=await api.step(db,cmd,pick(choice))
   assert.equal(result.award,'stage7')
   const saved=cloneJSON(await db.read()),s=state(saved),p=api.restore(s)
   assert.deepEqual(P.meetingClaim(p).confirmed,identity)
   assert.equal(s.claims.length,5)
   const {key,...rank}=identity
   assert.deepEqual(s.owned[cards.find(c=>c.key===key).id],rank)
   assert.equal(saved.slots[0].receipts.filter(r=>r.claim==='stage7').length,1)
   const boot=memory(saved)
   assert.ok((await api.step(boot,cmd,pick(identity))).duplicate)
   await assert.rejects(api.step(boot,command(saved),pick(offers.find(o=>o!==choice))))
   assert.deepEqual(await boot.read(),saved)
 }
})
test('competing branches and retry after lost acknowledgment',async()=>{
 const root=load('free71'),db=memory(root),cmd=command(root)
 const [a,b]=P.meetingRewards(path(root)).filter(c=>c.key==='a')
 assert.deepEqual([a.branch,b.branch],['A','B'])
 await assert.rejects(api.step(db,cmd,pick({...a,branch:'C'})))
 const both=await Promise.allSettled([api.step(db,cmd,pick(a)),api.step(db,{...cmd,id:'other'},pick(b))])
 assert.equal(both.filter(x=>x.status==='fulfilled').length,1)
 const win=both[0].status==='fulfilled'?a:b
 assert.equal(P.meetingClaim(path(await db.read())).confirmed.branch,win.branch)
 assert.equal((await db.read()).revision,root.revision+1)
 const fail=memory(root)
 fail.failOnce('after')
 await assert.rejects(api.step(fail,cmd,pick(a)),/FAULT_after/)
 assert.ok((await api.step(fail,cmd,pick({...a,text:'localized'}))).duplicate)
 await assert.rejects(api.step(fail,cmd,pick(b)),/CONFLICT/)
 assert.equal(P.meetingClaim(path(await fail.read())).confirmed.branch,'A')
})
