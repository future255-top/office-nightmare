import test from 'node:test'
import assert from 'node:assert/strict'
import {api,go,full} from './route7.mjs'
import {engine} from './sources5.mjs'
import {P,state,path,command,memory,load} from './meeting6.mjs'
import draw from './draw7.json' with {type:'json'}
test('actual Firewall draw · internal restart survives lost response without aid',async()=>{
 const root=load('base72'),p=path(root),db=memory(root)
 const {team,line}=draw
 const start=await go(db,['confirmFirewall',team,{}])
 const {battle,seed}=full.Firewall.firewallAttempt(p,P.previewFirewall(p,team))
 const {replayFirewall}=await engine('live/firewall-rules')
 const drawFrame=replayFirewall(battle,p.difficulty,seed,line)
 assert.equal(drawFrame.battle.outcome,'draw')
 assert.ok(drawFrame.last.result.reflected>0)
 for(const m of line.slice(0,-1))await go(db,['commitFirewall',m])
 const prior=await db.read(),cmd=command(prior),a=['commitFirewall',line.at(-1)]
 db.failOnce('after')
 await assert.rejects(api.step(db,cmd,a),/FAULT_after/)
 const r=await db.read(),q=api.restore(state(r)),boot=memory(r)
 assert.ok((await api.step(boot,cmd,a)).duplicate)
 assert.deepEqual(await boot.read(),r)
 assert.deepEqual(q.firewallLog.events.slice(-2),[line.at(-1),['draw']])
 const f=P.currentFirewall(q)
 assert.deepEqual(f.battle,P.currentFirewall(start).battle)
 assert.equal(f.attempt,0)
 assert.equal(f.help,'none')
 assert.deepEqual(r.profile,root.profile)
 assert.deepEqual(q.claims,p.claims)
})
