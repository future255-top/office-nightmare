import test from 'node:test'
import assert from 'node:assert/strict'
import {opt,make,Journal} from './sources7.mjs'
import {memory,command,state,path,load,P,meetingLines,team,open,play,pick,save} from './meeting6.mjs'
import {drain} from './delivery.mjs'

test('B07 · one host, ALL-07, interrupted speech, manual and automatic reward',async()=>{
 let db=memory(load('jointRoom0')),api=make(),lost=0,heard=0
 const read=()=>db.read(),d=async()=>state(await read()).dialogue
 const send=async(op,t)=>api.answer(db,command(await read()),op,t)
 const cursor=async()=>api.inspect(await read(),1).cursor
 const step=async a=>{
   const cmd=command(await read())
   await api.step(db,cmd,a)
   assert.ok((await api.step(db,cmd,a)).duplicate)
   await drain(db,1,cmd.run)
 }
 const seen=[]
 async function clear(){
   for(let j=0;j<20;j++){
     let c=await cursor()
     if(!c)return
     if(c.status==='available'){seen.push(c.id);await send('offer',c);c=await cursor()}
     if(c.id==='ALL-07'&&!seen.includes('resumed')){
       const old=await read()
       db.failOnce('staged')
       await assert.rejects(send('next',c),/FAULT_staged/)
       assert.deepEqual(await read(),old)
       await send('next',c)
       api=make();db=memory(JSON.parse(JSON.stringify(await read())))
       assert.equal((await cursor()).at,1)
       await assert.rejects(send('next',c),/STALE_CURSOR/)
       await assert.rejects(step(pick(P.meetingRewards(path(await read()))[0])),/TEXT_PENDING/)
       seen.push('resumed');c=await cursor()
     }
     await send('skip',c)
   }
   assert.fail('KS loop')
 }
 const line=meetingLines[0]
 async function run(){
   await clear()
   if(P.kitchenState(path(await read())).team.join()!==line.team.join())await step(team(line.team))
   await step(open)
   for(const m of line.line){
     const x=await d()
     assert.equal(x.cfg.stage,7)
     if(x.lock.owner==='BD'){
       assert.equal(x.book.used,x.book.window)
       assert.equal(api.inspect(await read(),1).cursor,null)
     }
     if(x.lock.owner==='BD'&&!lost){
       assert.ok(!Journal.nextText(x.book))
       const root=await read()
       const item=await send('take')
       if(item.output){
         if(!lost){
           db=memory(await read());api=make()
           await assert.rejects(send('ack',item.output.token),/EXPIRED/)
           assert.equal((await send('take')).output,null)
           assert.deepEqual((await d()).heard,x.heard)
           lost++
         }
         {
           db=memory(root)
           const accepted=await send('take')
           assert.deepEqual(accepted.output,item.output)
           await send('ack',item.output.token)
           await assert.rejects(send('ack',item.output.token),/EXPIRED/)
           heard++
         }
       }
     }
     await clear()
     await step(play(m))
   }
   await clear()
 }
 await run()
 assert.equal(path(await read()).phase,'free7')
 assert.deepEqual(seen.filter(id=>['11b','ALL-07','FREE-nox'].includes(id)),['11b','FREE-nox','ALL-07'])
 assert.equal(lost,1);assert.equal(heard,1)
 await step(pick(P.meetingRewards(path(await read())).find(c=>c.branch==='B')))
 const done=await read()
 assert.equal(api.inspect(done,1).next.id,'12.1a')
 save('jointDone7',done)
 await api.confirm(db,command(done),await api.preview(db,1),true)
 await run()
 assert.equal(path(await read()).phase,'meetingDone')
 assert.deepEqual(state(await read()).claims,state(done).claims)
 assert.equal((await read()).slots[0].receipts.filter(r=>r.claim==='stage7').length,1)
})
test('KS72 without BD and no optional content',async()=>{
 const base=load('jointRoom0')
 for(const options of [{...opt,BD:null,Session:null},{}]){
   const r=structuredClone(base)
   if(!options.Source)state(r).dialogue=null
   const db=memory(r),host=make(options)
   await host.step(db,command(r),open)
   assert.equal(host.inspect(await db.read(),1).cursor?.id,options.Source?'11a':undefined)
 }
})
test('a failed projection cannot erase an installed journal',async()=>{
 const r=load('jointRoom0'),db=memory(r)
 const host=make({...opt,onContentError:undefined,Flow:{...opt.Flow,project(){throw Error('BROKEN_PROJECT')}}})
 await assert.rejects(host.step(db,command(r),open),/BROKEN_PROJECT/)
 assert.deepEqual(await db.read(),r)
})
