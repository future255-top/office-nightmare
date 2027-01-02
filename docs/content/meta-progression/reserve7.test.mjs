import test from 'node:test'
import assert from 'node:assert/strict'
import {api,auditorLines} from './route7.mjs'
import {P,state,path,command,memory,load} from './meeting6.mjs'
for(const i of [0,1,2])test('auditorDone · permanent reserve, boot, no extra choice '+i,async()=>{
 const won=load('auditorDone'+i),boot=memory(won),r=await boot.read(),s=state(r)
 const p=api.restore(s),prior=load('firewallDone'+i)
 const win=P.auditorVictory(p)
 assert.equal(p.phase,'auditorDone')
 assert.equal(win.book.stage,9)
 assert.ok(!win.team.includes(win.free.hero))
 assert.deepEqual(p.claims,path(prior).claims)
 assert.deepEqual(s.claims,state(prior).claims)
 assert.equal(s.claims.length,6)
 assert.equal(s.rescued.length,7)
 assert.equal(s.owned['hex-zapis-do-knihy'].tier,'I')
 assert.equal(r.profile.runs.find(x=>x.id===s.run).stage,9)
 assert.equal(r.slots[0].delivered.filter(x=>x.id==='event/'+s.run+'/clear/9').length,1)
 for(const a of [['commitAuditorReward',win.free],['commitFirewallReward',win.free],['commitAuditor',auditorLines[i].line.at(-1)]]){
   await assert.rejects(api.step(boot,command(r),a))
   assert.deepEqual(await boot.read(),won)
 }
 assert.deepEqual((await api.preview(boot,1)).plan.lost.reserve,win.free)
})
