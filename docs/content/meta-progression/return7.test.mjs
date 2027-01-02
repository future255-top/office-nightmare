import test from 'node:test'
import assert from 'node:assert/strict'
import {api,go} from './route7.mjs'
import {load,state,path,memory,command,P} from './meeting6.mjs'
import {clock} from './clock5.mjs'
for(const slot of [1,2,3])for(const n of [8,9])test('room2 '+slot+' from '+n,async()=>{
 const db=memory(load('return'+n+'-'+slot))
 const time={session:'room',tick:10}
 await clock(db,{...command(await db.read(),slot),...time,type:'resume'})
 const before=await db.read(),s=state(before,slot)
 const c={...command(before,slot),...time,tick:110}
 const ticket=()=>api.preview(db,slot)
 const bad=await ticket()
 bad.plan.lost.attempt++
 await assert.rejects(api.confirm(db,c,bad,true),/INVALID_PREVIEW/)
 await assert.rejects(api.confirm(db,{...c,slot:slot%3+1},await ticket(),true),/FOREIGN_PREVIEW/)
 assert.ok((await api.confirm(db,c,await ticket(),false)).cancelled)
 assert.deepEqual(await db.read(),before)
 const stale=await ticket(),t=await ticket()
 assert.equal(t.plan.visit,2)
 await api.confirm(db,c,t,true)
 await assert.rejects(api.confirm(db,c,t,true))
 await assert.rejects(api.confirm(db,{...c,id:'late'},stale,true),/STALE/)
 const after=await db.read(),q=state(after,slot)
 assert.equal(path(after,slot).phase,'room2')
 assert.equal(q.playedMs,s.playedMs+100)
 assert.equal(q.lowest,s.lowest)
 assert.deepEqual(q.claims,s.claims)
 assert.deepEqual(path(after,slot).discoveries,path(before,slot).discoveries)
 assert.deepEqual(before.profile,after.profile)
 for(let j=0;j<3;j++)if(j!==slot-1)assert.deepEqual(before.slots[j],after.slots[j])
 assert.equal(path(after,slot).claims.length,4)
 assert.equal(q.claims.length,n===9?6:5)
 if(n===9&&slot===2){
   await clock(db,{...command(after,slot),...time,tick:110,type:'pause'})
   await go(db,['commitKitchen',['contract','Home Office']],slot)
   assert.equal(state(await db.read(),slot).lowest,'Home Office')
 }
})
