import test from 'node:test'
import assert from 'node:assert/strict'
import {clock} from './clock5.mjs'
import {api,P,state,path,frame,memory,at,act,command,actions,contracts} from './exercise5.mjs'
import {three} from './three5.mjs'
const stamp=(r,slot,session,tick,type)=>({expected:r.revision,slot,run:state(r,slot).run,session,tick,type})
const times=r=>r.slots.map(row=>row.current.playedMs)
test('MP61 pause, background, switch, monotonic ticks, crash recovery and two tabs',async()=>{
 let db=await three(),r=await db.read()
 const focus=(slot,tick,type,session='tabA')=>clock(db,stamp(r,slot,session,tick,type))
 assert.deepEqual([1,2,3].map(n=>path(r,n).run.seed),[47,47,3])
 assert.deepEqual([1,2,3].map(n=>path(r,n).phase),['inbox','room','hydra'])
 assert.deepEqual(r.slots.map(x=>x.current.difficulty),contracts)
 const two=await Promise.allSettled([focus(1,100,'resume'),focus(1,100,'resume','tabB')])
 assert.equal(two.filter(x=>x.status==='fulfilled').length,1)
 r=await db.read()
 const who=state(r).clock5.session
 const owner=(slot,tick,type)=>focus(slot,tick,type,who)
 await assert.rejects(focus(1,120,'resume','tabC'),/BUSY/)
 await assert.rejects(owner(1,80,'tick'),/CLOCK_ORDER/)
 r=await owner(1,200,'pause')
 assert.deepEqual(times(r),[100,0,0])
 r=await owner(1,10000,'resume')
 r=await owner(2,10050,'switch')
 const cmd={...command(r,2),tick:10100,session:who}
 const input=['commitKitchen',['contract',contracts[0]]]
 await assert.rejects(api.step(db,{...cmd,session:'tabC'},input),/NOT_OWNER/)
 await api.step(db,cmd,input)
 assert.ok((await api.step(db,cmd,input)).duplicate)
 r=await db.read()
 assert.deepEqual(times(r),[150,50,0])
 db=memory(JSON.parse(JSON.stringify(r)))
 r=await focus(2,3,'recover','restarted')
 await assert.rejects(owner(2,10150,'tick'),/NOT_OWNER/)
 r=await focus(3,83,'switch','restarted')
 r=await focus(3,103,'pause','restarted')
 assert.deepEqual(times(r),[150,130,20])
 await act(db,['commitKitchen',['contract',contracts[2]]],2)
 assert.equal(state(await db.read(),2).lowest,contracts[0])
 await assert.rejects(act(db,['commitKitchen',['contract',contracts[1]]],1))
})
test('MP61 return does not reset or double count elapsed time',async()=>{
 const db=at('free6')
 const r=await clock(db,stamp(await db.read(),1,'tab',50,'resume'))
 await api.confirm(db,{...command(r),session:'tab',tick:533},await api.preview(db,1),true)
 assert.equal(state(await db.read()).playedMs,483)
})
