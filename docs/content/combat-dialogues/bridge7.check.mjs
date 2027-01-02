import test from 'node:test'
import assert from 'node:assert/strict'
import {connectDialogue7} from './bridge7.mjs'
import {p,load,memory,auditorLines} from './fixtures7.mjs'
test('BD77 · actual optional entry survives missing import, missing line and bad storage',async()=>{
 const cfg={enabled:true,run:'abc',slot:1,stage:9}
 const {base:prior,opening:state}=load('base1')[9]
 const db=memory(state),input={stage:9,source:'commit',prior,state}
 const meta={...cfg,revision:30,eventId:'e1',owner:'free',index:0,alive:auditorLines[1].team}
 const old=db.getItem(p.checkpoint)
 assert.equal(await connectDialogue7({...cfg,enabled:false},()=>assert.fail()),null)
 assert.equal(await connectDialogue7(cfg,()=>Promise.reject(Error('catalog missing'))),null)
 const wrong=await connectDialogue7({...cfg,lookup:()=>null})
 assert.equal(wrong.committed(p,db,input,meta).count,0)
 const v=await connectDialogue7(cfg)
 assert.equal(v.committed(p,db,{...input,source:'preview'},meta),null)
 assert.equal(v.committed(p,{getItem(){throw Error()}},input,meta),null)
 assert.equal(v.committed(p,db,input,meta).count,1)
 assert.equal(v.next(meta).speaker,'auditor')
 assert.equal(v.next(meta),null)
 assert.equal(db.getItem(p.checkpoint),old)
 const move=auditorLines[1].line[0],next=p.commitAuditor(db,state,move)
 assert.ok(next)
 assert.equal(v.committed(p,db,input,meta),null)
 assert.deepEqual(p.readSave(db),next)
})
