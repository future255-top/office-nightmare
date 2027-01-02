import test from 'node:test'
import assert from 'node:assert/strict'
import {api,go,full,firewallLines} from './route7.mjs'
import {engine} from './sources5.mjs'
import {P,state,path,command,memory,load,save,meetingLines,team,open,play} from './meeting6.mjs'
const pick=c=>['commitFirewallReward',c]
test('prize8 · exact identity, no second grant, two tabs and lost answer',async()=>{
 const root=load('prize80'),p=path(root),cmd=command(root)
 assert.equal(p.claims.length,5)
 const offers=P.firewallRewards(p),types=new Set()
 for(const c of offers){
   types.add(c.branch??c.tier)
   const db=memory(root),a=pick(c),{text,...id}=c
   db.failOnce('after')
   await assert.rejects(api.step(db,cmd,a),/FAULT_after/)
   const written=await db.read()
   assert.equal(state(written).claims.length,6)
   assert.deepEqual(P.firewallClaim(api.restore(state(written))).confirmed,id)
   const boot=memory(written)
   assert.ok((await api.step(boot,cmd,pick({...c,text:'label'}))).duplicate)
   await assert.rejects(go(boot,a))
   assert.deepEqual(await boot.read(),written)
 }
 assert.deepEqual([...types].sort(),['A','B','II'])
 const db=memory(root)
 const [a,b]=['A','B'].map(branch=>offers.find(c=>c.branch===branch))
 const race=await Promise.allSettled([api.step(db,cmd,pick(a)),api.step(db,{...cmd,id:'other'},pick(b))])
 assert.equal(race.filter(x=>x.status==='fulfilled').length,1)
 assert.equal(race.find(x=>x.reason).reason.message,'STALE')
 await assert.rejects(api.step(db,cmd,pick(b)),/CONFLICT/)
 assert.equal((await db.read()).slots[0].receipts.filter(x=>x.claim==='stage8').length,1)
})
test('new team replaces only slot six, compatible team restores it automatically',async()=>{
 const root=load('firewallDone0'),db=memory(root)
 await api.confirm(db,command(root),await api.preview(db,1),true)
 const meet=meetingLines[0]
 if(P.kitchenState(path(await db.read())).team.join()!==meet.team.join())await go(db,team(meet.team))
 await go(db,open)
 for(const m of meet.line)await go(db,play(m))
 const again=await db.read(),p=path(again)
 assert.equal(p.phase,'meetingDone')
 const fw=firewallLines[0],alt=['ember','volt','nox']
 const {simulateFirewall}=await engine('campaign/firewall-fixtures')
 const other=simulateFirewall({...full.Firewall.firewallAttempt(p,P.previewFirewall(p,alt)),difficulty:p.difficulty})
 assert.equal(other.s.outcome,'win')
 for(const route of [fw,{team:alt,line:other.line}]){
   const fork=memory(again)
   await go(fork,['confirmFirewall',route.team,{}])
   for(const m of route.line)await go(fork,['commitFirewall',m])
   let q=path(await fork.read())
   if(route===fw){
     assert.equal(q.phase,'firewallDone')
     assert.deepEqual(q.claims,path(root).claims)
     assert.deepEqual(P.firewallRewards(q),[])
   }else{
     assert.equal(q.phase,'prize8')
     const prior=P.firewallClaim(q).previous
     assert.ok(!P.firewallRewards(q).some(c=>c.key===prior.key))
     q=await go(fork,pick(P.firewallRewards(q)[0]))
     assert.deepEqual(q.claims.slice(0,5),path(root).claims.slice(0,5))
     assert.notDeepEqual(q.claims.at(-1),path(root).claims.at(-1))
   }
   const out=await fork.read()
   assert.deepEqual(state(out).claims,state(root).claims)
   assert.deepEqual(out.profile,root.profile)
   assert.equal(out.slots[0].receipts.filter(x=>x.claim==='stage8').length,1)
 }
})
