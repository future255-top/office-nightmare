import test from 'node:test'
import assert from 'node:assert/strict'
import {P,C,Live,local} from './fixture4.mjs'
import {session,play,options,api,through,reward,advance} from './helpers4.mjs'
for(const [i,d] of C.contracts.entries())test('MP41 repeated losses, menu, assistance '+d,async()=>{
 for(let h of [session(options(i)),await through(i,'Elixir',1)]){
   if((await h.path()).phase==='keeper')await h.act({type:'exchange',slot:1})
   const baseline=await h.path()
   for(let n=1;n<=5;n++){
     for(let j=0;j<20&&Live.outcome((await h.path()).run.s)==='active';j++)await h.act(play('end'))
     const lost=await h.path()
     assert.equal(Live.outcome(lost.run.s),'loss')
     assert.equal(lost.run.attempt,n-1)
     const cmd=await h.act({type:'retry'})
     const now=await h.path()
     const expected=now.run.s.b&&i&&n%2?'hp':[2,5].includes(n)?'card':'energy'
     assert.equal(now.run.aid,expected)
     assert.equal(now.run.attempt,n)
     assert.equal(now.run.s.e,expected==='energy'?5:4)
     assert.deepEqual(now.pool,baseline.pool)
     assert.deepEqual(now.claims,baseline.claims)
     assert.equal(P.openingHand(now),null)
     assert.ok((await api.step(h.db,cmd,{type:'retry'})).duplicate)
     await assert.rejects(h.act({type:'retry'}),/NO_RETRY/)
     const db=local()
     assert.ok(P.writeSave(db,now))
     for(let j=0;j<3;j++)assert.deepEqual(P.readSave(db),now)
     // Explicit terminal fixture for each assisted entry.
     const draw=P.saveTurn(now,{...now.run,s:{...now.run.s,boss:0,life:[0,0,0]}})
     assert.equal(draw.retry,'draw')
     assert.deepEqual(draw.run,now.run)
     assert.deepEqual(draw.claims,now.claims)
     assert.equal(P.openingHand(draw),null)
   }
   await h.reload()
 }
})
test('MP41 all five exchanges and keeping hand lock after reopening',async()=>{
 const base=await through(1,'Elixir',1)
 for(const slot of [null,0,1,2,3,4]){
   const h=await base.reload()
   await h.act({type:'exchange',slot})
   const again=await h.reload()
   assert.equal((await again.path()).run.exchange,slot)
   await assert.rejects(again.act({type:'exchange',slot:0}))
   assert.deepEqual(await again.path(),await h.path())
 }
})
test('MP41 natural Keeper 0/0 on D5, no additional exchange or assistance',async()=>{
 const h=await through(1,'Elixir',0)
 await h.act(reward(1,'a'))
 await h.act(advance)
 const start=await h.path()
 const ops='h d w end p g a end h w v end p a u end h v w end p v d a end v h d end h d end d !0'.split(' ')
 await h.fight(ops.map(k=>play(k)))
 const before=await h.path()
 const f=Live.action(Live.context(before.run),before.run.s,'end')
 assert.equal(Live.outcome(f.after),'draw')
 await h.act(play('end'))
 const p=await (await h.reload()).path()
 assert.equal(p.retry,'draw')
 assert.deepEqual(p.run.s,start.run.entry)
 assert.deepEqual(p.claims,start.claims)
 assert.equal(p.run.aid,'none')
 assert.equal(p.run.attempt,0)
 assert.equal(P.openingHand(p),null)
})
