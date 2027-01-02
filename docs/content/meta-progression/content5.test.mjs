import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,state,path,frame,memory,at,act,command,actions,deps,load} from './exercise5.mjs'
import {ledger5} from './ledger5.mjs'
import {channels5,advance} from './content5.mjs'
import {opening4} from './opening4.mjs'
import {empty,install} from './campaign.mjs'
import {drain,deliver} from './delivery.mjs'
import {three} from './three5.mjs'
import {external} from './sources5.mjs'
const ks=f=>external('ON_KS','docs/content/kitchen-story/'+f+'.mjs')
const channels=channels5({...deps,Lesson:await ks('live-tutor'),Priority:await ks('priority4'),
 Client:await external('ON_BD','docs/content/combat-dialogues/client.mjs'),
 limits:(await external('ON_ENGINE','docs/simulations/b3-abilities.mjs')).limits})
const host=opening4(deps,channels)
for(const mode of ['off','first'])test('MP62 BD42 and KS47 confirmed opening '+mode,async()=>{
 let db=memory(install(empty(),1,host.create('content',{seed:47,first:'Elixir',difficulty:'Pracovný deň'}),host.codecs))
 const first=await db.read()
 const a=await channels.stage(db,command(first),host.codecs,{mode})
 assert.ok(a.output)
 const c=state(await db.read()).dialogue
 assert.equal(c.item.channel,mode==='off'?'voice':'tutor')
 const tx=(cmd,status)=>channels.consume(db,cmd,host.codecs,a.output,status)
 await assert.rejects(tx(command(await db.read()),'consumed'),/ORDER/)
 for(const status of ['delivered','acknowledged','consumed']){
   const cmd=command(await db.read())
   if(status==='acknowledged'){
     db.failOnce('staged')
     await assert.rejects(tx(cmd,status),/FAULT_/)
   }
   const result=await tx(cmd,status)
   if(status==='consumed')assert.ok(result.output.id)
   else assert.equal(result.output,null)
   db=memory(JSON.parse(JSON.stringify(await db.read())))
   const dup=await tx(cmd,status)
   assert.ok(dup.duplicate&&!dup.output)
 }
 const before=path(first)
 let receipt
 await host.step(db,command(await db.read()),{type:'play',op:'u',aim:0},e=>{receipt=e.frame})
 await channels.stage(db,command(await db.read()),host.codecs,{before,receipt,mode})
 const x=state(await db.read()).dialogue
 assert.equal(x.voice.run.engine.log.at(-1).seq,2)
 assert.equal(x.joint.state.seq,2)
 await assert.rejects(channels.stage(db,command(await db.read()),host.codecs),/ALREADY_STAGED/)
})
test('MP62 pending clear across slots, after-commit acknowledgement and repeated drain',async()=>{
 const db=await three(3)
 const moves=actions(1,4)
 for(const a of moves.slice(0,-1))await act(db,a,2)
 await act(db,moves.at(-1),2,false)
 const r=await db.read(),row=r.slots[1],seq=row.pending[0].seq
 assert.equal(row.pending[0].event.stage,4)
 await act(db,actions(0,3)[1],1)
 assert.deepEqual((await db.read()).slots[1],row)
 db.failOnce('staged')
 await assert.rejects(deliver(db,2,'run1',seq))
 assert.deepEqual((await db.read()).slots[1],row)
 db.failOnce('after')
 await assert.rejects(deliver(db,2,'run1',seq))
 const reboot=memory(await db.read())
 assert.ok((await deliver(reboot,2,'run1',seq)).duplicate)
 for(let i=0;i<2;i++)assert.deepEqual(await drain(reboot,2,'run1'),[])
 assert.equal((await reboot.read()).profile.log.filter(e=>e.key==='run1/clear/4').length,1)
})
test('MP62 model only, expired notice must not enter another attempt or returned kitchen',async()=>{
 const mock=ledger5(deps,{notice:()=> 'isolated'})
 const db=at('dashboardOpening')
 await mock.step(db,command(await db.read()),actions(1,4)[1])
 const r=await db.read(),key=state(r).path5.mail[0].key
 await api.confirm(db,command(r),await api.preview(db,1),true)
 await assert.rejects(advance(db,command(await db.read()),mock.codecs,key,'delivered'),/EXPIRED/)
 assert.deepEqual(state(await db.read()).path5.mail,[])
 const retry=at('dashboardOpening')
 let s=path(await retry.read())
 while(frame(P,s).battle.outcome==='active'){
   await mock.step(retry,command(await retry.read()),['commitDashboard',['end']])
   s=path(await retry.read())
 }
 const lost=await retry.read(),old=state(lost).path5.mail[0].key
 await mock.step(retry,command(lost),['commitDashboard',['retry',['aegis','chronos','ember'],{},'energy']])
 await assert.rejects(advance(retry,command(await retry.read()),mock.codecs,old,'delivered'),/EXPIRED/)
})
