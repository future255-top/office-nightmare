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
