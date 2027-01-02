import test from 'node:test'
import assert from 'node:assert/strict'
import {api,origin,command,memory,path,state,actions,P,frame} from './exercise5.mjs'
test('MP54 isolated scratch write, stale or failed CAS never shows a committed turn',async()=>{
 const root=await origin(),db=memory(root),cmd=command(root),a=actions(1,3)[0]
 const start=frame(P,path(root))
 for(const point of ['before','checked','staged']){
   db.failOnce(point)
   await assert.rejects(api.step(db,cmd,a),/FAULT_/)
   assert.deepEqual(await db.read(),root)
 }
 await assert.rejects(api.step(db,cmd,['commitInbox',['wrong']]))
 await assert.rejects(api.step(db,{...cmd,confirmed:false},a))
 assert.deepEqual(await db.read(),root)
 db.failOnce('after')
 await assert.rejects(api.step(db,cmd,a),/FAULT_after/)
 const next=await db.read()
 assert.equal(next.revision,root.revision+1)
 assert.notDeepEqual(frame(P,api.restore(state(next))).battle,start.battle)
 assert.ok((await api.step(db,cmd,a)).duplicate)
 await assert.rejects(api.step(db,{...cmd,id:'other'},a),/STALE/)
 await assert.rejects(api.step(db,cmd,actions(1,3)[1]),/CONFLICT/)
 assert.deepEqual(next,await db.read())
})
