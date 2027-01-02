import test from 'node:test'
import assert from 'node:assert/strict'
import {api,P,cloneJSON,command,load,memory,path,pick,play,state,meetingLines} from './meeting6.mjs'
import {drain} from './delivery.mjs'
import {cards} from './catalog.mjs'

for(const i of [0,1,2])test('atomic seventh rescue, crash before and after CAS '+i,async()=>{
 const root=load('last'+i),db=memory(root),cmd=command(root)
 const move=play(meetingLines[i].line.at(-1))
 assert.equal(path(root).pool.length,9)
 await assert.rejects(api.step(db,cmd,pick({key:'a',tier:'III',branch:'A'})))
 const ticket=await api.preview(db,1)
 await api.confirm(db,cmd,ticket,false)
 db.failOnce('staged')
 await assert.rejects(api.step(db,cmd,move),/FAULT_staged/)
 assert.deepEqual(await db.read(),root)
 db.failOnce('after')
 await assert.rejects(api.step(db,cmd,move),/FAULT_after/)
 const r=cloneJSON(await db.read()),s=state(r),p=api.restore(s)
 assert.equal(p.phase,'free7')
 assert.deepEqual(p.rescued,p.route)
 assert.equal(new Set(p.rescued).size,7)
 assert.equal(p.pool.length,10)
 const win=P.meetingVictory(p)
 assert.equal(win.hero,p.route[6])
 assert.deepEqual(p.pool,win.pool)
 assert.equal(s.health[win.hero.toLowerCase()].hp,p.pool[9].max)
 assert.equal(Object.keys(s.equipped).length,10)
 assert.deepEqual(win.unlocked,i===2?['Volt-3']:[])
 for(const key of win.unlocked){
   const id=cards.find(x=>x.key===key).id
   assert.equal(state(root).owned[id],undefined)
   assert.equal(s.owned[id].tier,'I')
 }
 assert.deepEqual(p.claims,path(root).claims)
 assert.equal(s.claims.length,4)
 assert.equal(r.slots[0].pending.filter(x=>x.event.stage===7).length,1)
 const boot=memory(r)
 assert.ok((await api.step(boot,cmd,move)).duplicate)
 await drain(boot,1,s.run)
 await drain(boot,1,s.run)
 assert.deepEqual(await boot.read(),load('free7'+i))
})
