import test from 'node:test'
import assert from 'node:assert/strict'
import {opt} from './sources7.mjs'
import {story7} from './host7.mjs'
import {load,memory,state,path,command} from './meeting6.mjs'
import {full,go,firewallLines,auditorLines} from './route7.mjs'

test('KS72 journal resumes on actual return from auditorDone',async()=>{
 let host=story7(full,opt),db=memory(load('jointDone7'))
 const start=state(await db.read()).dialogue
 assert.equal(start.book.phase,'meetingDone')
 const send=a=>go(db,a,1,host)
 for(const [name,line] of [['Firewall',firewallLines[0]],['Auditor',auditorLines[0]]]){
   await send(['confirm'+name,line.team,{}])
   for(const action of line.line)await send(['commit'+name,action])
   if(name==='Firewall')await send(['commitFirewallReward',full.P.firewallRewards(path(await db.read()))[0]])
   const root=await db.read(),d=state(root).dialogue
   assert.equal(d.suspended,true)
   assert.deepEqual(d.book,start.book)
   assert.deepEqual(d.heard,start.heard)
   assert.equal(host.inspect(root,1).cursor,null)
   db=memory(JSON.parse(JSON.stringify(root)))
   host=story7(full,opt)
 }
 const r=await db.read()
 assert.equal(path(r).phase,'auditorDone')
 await host.confirm(db,command(r),await host.preview(db,1),true)
 const back=await db.read(),d=state(back).dialogue
 assert.equal(host.inspect(back,1).phase,'room2')
 assert.equal(d.book.phase,'room2')
 assert.equal(d.seq,start.seq+1)
 assert.ok(!d.suspended)
 assert.deepEqual(d.heard,start.heard)
 assert.equal(d.voice,null)
})
