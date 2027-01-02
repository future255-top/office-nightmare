import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,state,path,frame,memory,at,act,load,command,pay,actions} from './exercise5.mjs'
import {buffer} from './sources5.mjs'
test('MP57 deferred physical card, ROLLBACK and retargeting',async()=>{
 let db=at('5-0-',8)
 for(let j=8;j<=12;j++){
   const saved=JSON.parse(JSON.stringify(await db.read()))
   const f=frame(P,api.restore(state(saved)))
   assert.equal(f.battle.removed,j<12?'d':null)
   assert.equal(f.announcement.name,j<12?'ROLLBACK':'INNER JOIN')
   assert.deepEqual(f.announcement.target,j<12?[1]:[1,2])
   if(j===12)break
   db=memory(saved)
   await act(db,actions(0,5)[j+1])
 }
})
test('MP57 DISTINCT on real retry deal, active team and aid',async()=>{
 const db=at('queryOpening',2)
 let p=path(await db.read())
 for(let j=0;j<31;j++){
   const f=frame(P,p)
   const m=f.battle.outcome==='loss'?['retry',['aegis','chronos','elixir'],{},'energy']:['end']
   p=await act(db,['commitQuery',m])
 }
 const f=frame(P,p)
 assert.equal(f.attempt,4)
 assert.equal(f.help,'energy')
 assert.equal(f.announcement.name,'5a')
 assert.deepEqual(f.choice.team,['aegis','chronos','elixir'])
 for(const [move,n] of [[['x'],1],[['a'],2]]){
   await act(db,['commitQuery',move])
   const restored=frame(P,api.restore(state(await db.read())))
   assert.equal(restored.battle.tactics.actors.length,n)
   assert.deepEqual(restored.announcement.target,f.announcement.target)
 }
})
test('MP57 older return with fourth only, fifth pending until CAS',async()=>{
 const old=path(load('dashboardDone1')),store=buffer(old)
 const room=P.confirmKitchenReturn(store,P.previewKitchenReturn(store),true)
 assert.deepEqual(room.kitchen.events.at(-1),['return','h'])
 assert.equal(P.readSave(store).claims.length,2)
 assert.equal((await import('./sources5.mjs')).deps.Room.previousReward(room,5),null)
 const db=at('free5'),root=await db.read(),cmd=command(root),a=pay(path(root))
 assert.deepEqual(P.queryClaim(path(root)),{stage:5,previous:null,confirmed:null})
 db.failOnce('before')
 await assert.rejects(api.step(db,cmd,a))
 assert.deepEqual(await db.read(),root)
 assert.equal((await api.step(db,cmd,a)).award,'stage5')
 assert.ok((await api.step(db,cmd,a)).duplicate)
 const q=api.restore(state(await db.read()))
 assert.equal(P.queryClaim(q).confirmed,a[1].key)
 assert.equal(q.claims.length,4)
})
