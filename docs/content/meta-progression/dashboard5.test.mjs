import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,state,path,frame,memory,at,act,lose,load,command,pay} from './exercise5.mjs'
test('MP56 two independent crystals after cold restore, swapped reserve and retry',async()=>{
 for(const [k,hp] of [[0,[8,8]],[2,[0,8]],[4,[0,1]]]){
   const p=api.restore(state(load('4-1-'+k)))
   const {filter,dax}=frame(P,p).battle.opening.crystals
   assert.deepEqual([filter,dax],hp)
 }
 const db=at('room')
 await act(db,['commitKitchen',['team',['aegis','chronos','ember'],{ember:'h'}]])
 await act(db,['confirmDashboard'])
 assert.ok(state(await db.read()).equipped.ember.includes('ember-makro'))
 await lose(db,'Dashboard')
 const team=['elixir','aegis','chronos']
 await act(db,['commitDashboard',['retry',team,{},'energy']])
 const f=frame(P,api.restore(state(await db.read())))
 assert.equal(f.attempt,1)
 assert.equal(f.help,'energy')
 assert.deepEqual(f.choice.team,team)
})
test('MP56 fourth win, payment fault, other choice, duplicate',async()=>{
 const db=at('free4'),root=await db.read(),cmd=command(root),p=api.restore(state(root))
 const a=pay(p),other=['commitDashboardReward',P.dashboardRewards(p).find(c=>c.key!=='h')]
 assert.equal(P.dashboardClaim(p).confirmed,null)
 db.failOnce('staged')
 await assert.rejects(api.step(db,cmd,a),/FAULT_staged/)
 assert.deepEqual(await db.read(),root)
 assert.equal((await api.step(db,cmd,a)).award,'stage4')
 const next=await db.read()
 assert.deepEqual(P.dashboardClaim(api.restore(state(next))),{stage:4,previous:null,confirmed:'h'})
 assert.ok((await api.step(db,cmd,a)).duplicate)
 await assert.rejects(api.step(db,cmd,other),/CONFLICT/)
 await assert.rejects(act(db,other))
 assert.deepEqual(await db.read(),next)
})
