import test from 'node:test'
import assert from 'node:assert/strict'
import {api,go,firewallLines} from './route7.mjs'
import {path,state,load,save,command,P,memory} from './meeting6.mjs'
import {buffer} from './sources5.mjs'
const play=m=>['commitFirewall',m]
test('B08 · no future hand before confirmed selection',async()=>{
 const root=load('base70'),db=memory(root),cmd=command(root),p=path(root)
 const {team}=firewallLines[0],gear=P.previewFirewall(p,team,{})
 assert.ok(!('hand' in gear))
 const action=['confirmFirewall',team,{}]
 await assert.rejects(api.step(db,{...cmd,confirmed:false},action))
 db.failOnce('staged')
 await assert.rejects(api.step(db,cmd,action),/FAULT_staged/)
 assert.deepEqual(await db.read(),root)
 await api.step(db,cmd,action)
 const s=state(await db.read()),q=api.restore(s)
 assert.deepEqual(q.firewallChoice,{team,changes:{}})
 assert.ok(!('hand' in q.firewallChoice))
 assert.deepEqual(P.currentFirewall(q).battle.heroes.hand,P.firewallEntry(q).battle.heroes.hand)
 assert.ok(Object.values(s.owned).some(x=>x.tier==='III'&&x.branch==='B'))
 assert.equal(s.battle.boss,'Firewall')
 assert.deepEqual(await db.read(),load('step8-0-0'))
})
test('B08 · loss, new team, one aid, no manual draw',async()=>{
 const db=memory(load('step8-0-0'))
 let p=path(await db.read())
 const ref=buffer(p)
 await assert.rejects(go(db,play(['draw'])))
 for(let j=0;j<40&&P.currentFirewall(p).battle.outcome==='active';j++){
   const direct=P.commitFirewall(ref,p,['end'])
   p=await go(db,play(['end']))
   assert.deepEqual(api.restore(state(await db.read())),direct)
 }
 assert.equal(P.currentFirewall(p).battle.outcome,'loss')
 assert.equal(p.claims.length,5)
 const before=await db.read(),team=['aegis','chronos','ember']
 save('loss8',before)
 const gear=P.firewallRetryOptions(p,team,{})
 for(const aid of gear.help.filter(h=>!Array.isArray(h)||h[1]===gear.active[0].key)){
   const fork=memory(before),action=play(['retry',team,{},aid])
   const restored=await go(fork,action)
   assert.deepEqual(restored,P.commitFirewall(buffer(p),p,action[1]))
   const f=P.currentFirewall(api.restore(state(await fork.read())))
   assert.deepEqual(f.choice.team,team)
   assert.equal(f.attempt,1)
   assert.equal(f.battle.heroes.energy,aid==='energy'?6:5)
   if(Array.isArray(aid))assert.ok(f.battle.heroes.hand.includes(aid[1]))
   if(aid==='energy')save('retry8',await fork.read())
   await assert.rejects(go(fork,action))
 }
})
test('B08 · protocol, fire, phase 2 and a successful repair at real save boundaries',async()=>{
 const needed=new Set(['switch','fire','second','repair'])
 const list=firewallLines[1].line
 for(let j=1;j<=list.length&&needed.size;j++){
   const snapshot=load('step8-1-'+j)
   const f=P.currentFirewall(path(snapshot)),a=f.announcement,b=f.last
   const labels=[a&&a.protocol!==b.announcement.protocol&&'switch',a?.phase===2&&'second',
     f.battle.heroes.fire.length&&'fire',b.result?.healed>0&&'repair'].filter(x=>needed.has(x))
   if(!labels.length)continue
   const before=load('step8-1-'+(j-1)),db=memory(before)
   db.failOnce('staged')
   await assert.rejects(go(db,play(list[j-1])),/FAULT_staged/)
   assert.deepEqual(await db.read(),before)
   await go(db,play(list[j-1]))
   assert.deepEqual(await db.read(),snapshot)
   assert.deepEqual(P.currentFirewall(api.restore(state(snapshot))),f)
   for(const label of labels)needed.delete(label)
   console.log(labels,j)
 }
 assert.deepEqual([...needed],[])
})
