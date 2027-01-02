import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,act,at,back,cloneJSON,command,contracts,load,memory,path,play,state,meetingLines} from './meeting6.mjs'
import {lose} from './exercise5.mjs'
import {clock} from './clock5.mjs'

test('second kitchen from opening, combat, loss, retry, rescue and upgrade',async()=>{
 const fight=at('locked',1)
 await lose(fight,'Meeting')
 const loss=await fight.read()
 await act(fight,play(['retry',meetingLines[1].team,{},'energy']))
 for(const root of [load('locked1'),load('mid1'),loss,await fight.read(),load('free71'),load('meetingDone1')]){
   const db=memory(root),p=path(root)
   const t=await api.preview(db,1)
   assert.equal(t.plan.visit,2)
   assert.deepEqual(t.plan.lost.victories,p.pool.length===10?[7]:[])
   assert.deepEqual(t.plan.lost.upgrade,P.meetingClaim(p).confirmed)
   await api.confirm(db,command(root),t,true)
   const saved=await db.read(),r=api.restore(state(saved))
   assert.equal(r.phase,'room2')
   assert.equal(await api.preview(db,1),null)
   assert.deepEqual(r.rescued,p.route.slice(0,6))
   assert.deepEqual(r.pool,path(load('room21')).pool)
   assert.deepEqual(r.claims,p.claims.slice(0,4))
   assert.deepEqual(r.discoveries,p.discoveries)
   assert.deepEqual(state(saved).claims,state(root).claims)
   assert.deepEqual(saved.profile,root.profile)
   assert.equal(state(saved).playedMs,state(root).playedMs)
   await assert.rejects(api.confirm(db,command(root),t,true),/INVALID_PREVIEW/)
 }
})

test('opaque ticket, crash and change of contract at visit two',async()=>{
 const root=load('meetingDone1'),db=memory(root),cmd=command(root),get=()=>api.preview(db,1)
 const cancelled=await get()
 await api.confirm(db,cmd,cancelled,false)
 await assert.rejects(api.confirm(db,cmd,cancelled,true))
 const forged=await get()
 forged.plan.lost.victories=[]
 await assert.rejects(api.confirm(db,cmd,forged,true))
 await assert.rejects(api.confirm(db,{...cmd,slot:2},await get(),true))
 await assert.rejects(api.confirm(memory(root),cmd,await get(),true))
 const t=await get()
 db.failOnce('staged')
 await assert.rejects(api.confirm(db,cmd,t,true),/FAULT_staged/)
 assert.deepEqual(await db.read(),root)
 const stale=await get()
 await clock(db,{...cmd,session:'tab',type:'resume',tick:40})
 await assert.rejects(api.confirm(db,cmd,stale,true),/STALE/)
 const active={...command(await db.read()),session:'tab',tick:6040}
 const ticket=await get()
 db.failOnce('after')
 await assert.rejects(api.confirm(db,active,ticket,true),/FAULT_after/)
 const boot=memory(cloneJSON(await db.read()))
 const s=state(await boot.read())
 assert.equal(s.playedMs,state(root).playedMs+6000)
 assert.equal(api.restore(s).phase,'room2')
 await clock(boot,{...command(await boot.read()),session:'tab',type:'pause',tick:6040})
 await act(boot,['commitKitchen',['contract',contracts[0]]])
 await act(boot,['commitKitchen',['contract',contracts[2]]])
 const changed=state(await boot.read())
 assert.equal(changed.lowest,contracts[0])
 assert.equal(changed.difficulty,contracts[2])
 assert.equal(changed.playedMs,s.playedMs)
 assert.equal(api.restore(changed).phase,'room2')
})
