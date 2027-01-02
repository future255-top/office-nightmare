import test from 'node:test'
import assert from 'node:assert/strict'
import {api,go,firewallLines} from './route7.mjs'
import {load,memory,state,path,P} from './meeting6.mjs'
test('a real fourth card and a specialization survive B08 and B09 confirmation',async()=>{
 for(const [name,source,team] of [
   ['Firewall','base70',firewallLines[0].team],
   ['Auditor','firewallDone0',['chronos','hex','elixir']]]){
   const r=load(source),db=memory(r),changes={chronos:'u'}
   const preview=P['preview'+name](path(r),team,changes)
   assert.ok(preview)
   assert.ok(preview.active.some(c=>c.key==='B'))
   assert.ok(!preview.active.some(c=>c.key==='u'))
   await assert.rejects(go(db,['confirm'+name,team,{unknown:'u'}]))
   assert.deepEqual(await db.read(),r)
   await go(db,['confirm'+name,team,changes])
   const restored=state(JSON.parse(JSON.stringify(await db.read())))
   const p=api.restore(restored),f=P['current'+name](p)
   assert.deepEqual(f.choice,preview)
   assert.ok(restored.equipped.chronos.includes('chrono-uzavierka'))
   assert.ok(!restored.equipped.chronos.includes('chrono-prepocet'))
   assert.equal(restored.owned['chrono-rez'].branch,'B')
   assert.equal(f.battle.deck.find(c=>c.key==='a').branch,'B')
 }
})
test('real permanent Hex-0 in slot 2 suppresses temporary II',()=>{
 const r=load('three7')
 const p=api.restore(state(r,2))
 assert.deepEqual(p.claims[5],{kind:'II',key:'Hex-0'})
 assert.equal(P.currentAuditor(p).choice.temporaryKey,null)
 assert.equal(state(r,2).owned['hex-zapis-do-knihy'].tier,'II')
})
