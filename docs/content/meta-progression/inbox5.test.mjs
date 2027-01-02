import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {api,P,state,path,frame,memory,origin,act,lose,contracts,at,load} from './exercise5.mjs'
import {pack,unpack} from './transfer.mjs'
import {api as previous} from './helpers4.mjs'
test('MP55 portable MP52 and confirmed spam choice survive closing',async()=>{
 const root=unpack((await import('./campaign.mjs')).empty(),pack(await origin()),previous.codecs)
 const db=memory(root)
 const s=await act(db,['commitInbox',['end']])
 const key=frame(P,s).legal.discard.eligible[0]
 const p=await act(db,['commitInbox',['discard',[key]]])
 const reloaded=memory(JSON.parse(JSON.stringify(await db.read())))
 const saved=api.restore(state(await reloaded.read()))
 assert.deepEqual(frame(P,saved),frame(P,p))
 assert.equal(frame(P,saved).legal.discard,null)
 await assert.rejects(act(reloaded,['commitInbox',['discard',[]]]))
 assert.deepEqual(await reloaded.read(),await db.read())
})
test('MP55 loss, retry with each aid and changed team',async()=>{
 const db=memory(await origin())
 await lose(db,'Inbox')
 for(const aid of ['hp','energy','none',['card','u']]){
   const next=memory(await db.read())
   const team=['elixir','aegis','chronos']
   const p=await act(next,['commitInbox',['retry',team,{},aid]])
   const f=frame(P,api.restore(state(await next.read())))
   assert.deepEqual(f.choice.team,team)
   assert.equal(f.attempt,1)
   assert.deepEqual(f.help,aid)
   assert.deepEqual(p.rescued.length,2)
 }
})
test('MP55 real Inbox reflection draw, one automatic restart',async()=>{
 const db=memory(await origin(0)),before=frame(P,path(await db.read()))
 const source=readFileSync(process.env.ON_ENGINE+'/v2/campaign/test-inbox-path.mjs','utf8')
 const moves=JSON.parse(source.split("test('real draw")[1].match(/const line=(\[.*\])/)[1])
 for(const move of moves)await act(db,['commitInbox',move])
 const p=api.restore(state(await db.read()))
 assert.deepEqual(p.inboxLog.events.at(-1),['draw'])
 assert.deepEqual(frame(P,p).battle,before.battle)
 assert.equal(frame(P,p).attempt,0)
 await assert.rejects(act(db,['commitInbox',['draw']]))
})
test('MP55 full healing and room-only changes',async()=>{
 for(let i=0;i<3;i++){
   const db=at('room',i)
   const p=api.restore(state(await db.read()))
   assert.equal(P.kitchenTeams(p).length,20)
   assert.ok(p.pool.length===6&&p.pool.every(h=>!h.wound&&h.hp===h.max))
   const team=['elixir','chronos','hex']
   await act(db,['commitKitchen',['team',team,{}]])
   await act(db,['commitKitchen',['contract',contracts[(i+1)%3]]])
   assert.deepEqual(state(await db.read()).team,team)
   assert.equal(state(await db.read()).lowest,contracts[Math.min(i,(i+1)%3)])
   assert.equal(load('trace3'+i).rows.at(-2)[0],'free3')
 }
})
