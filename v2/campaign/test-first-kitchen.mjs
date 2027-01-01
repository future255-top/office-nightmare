import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts} from '../live/contracts.mjs'
import {rescuable} from './catalog.mjs'
import {thirdWin,starters} from './inbox-fixtures.mjs'

const change=(db,s,name)=>p.commitKitchen(db,s,['contract',name])
for(const [i,name] of contracts.entries())test(name+' · six healthy heroes, all parties on seven routes and no change to the recorded encounter',()=>{
 let count=0
 for(const first of rescuable){
  const {db,won}=thirdWin(i,first)
  const before=p.currentInbox(won)
  assert.ok(won.pool.some(h=>h.wound))
  assert.equal(change(db,won,contracts[0]),null)
  assert.equal(p.kitchenState(won),null)
  const room=p.commitKitchen(db,won,['enter'])
  assert.deepEqual(room,p.readSave(db))
  assert.equal(room.phase,'room')
  assert.equal(room.pool.length,6)
  assert.ok(room.pool.every(h=>h.hp===h.max&&!h.wound))
  assert.equal(p.commitKitchen(db,room,['enter']),null)
  assert.equal(p.commitKitchen(db,won,['enter']),null)
  const state=p.kitchenState(room)
  assert.deepEqual(state.team,starters)
  assert.equal(state.book.pending,null)
  assert.equal(state.roster[5],won.route[2].toLowerCase())
  const options=p.kitchenTeams(room)
  assert.equal(options.length,20)
  for(const ids of options){
   const team=ids.toReversed()
   const next=p.previewKitchen(room,team)
   assert.deepEqual(next.team,team)
   assert.equal(next.active.length,9)
   assert.ok(!('pile' in next||'hand' in next||'rng' in next))
   count++
  }
  assert.equal(p.previewKitchen(room,['elixir','elixir','ember']),null)
  assert.equal(p.previewKitchen(room,['aegis','chronos','ghost']),null)
  assert.equal(p.previewKitchen(room,starters,{elixir:'l'}),null)
  const easier=change(db,room,contracts[(i+1)%3])
  assert.equal(easier.difficulty,contracts[(i+1)%3])
  assert.equal(easier.lowest,contracts[Math.min(i,(i+1)%3)])
  assert.equal(easier.run.difficulty,name)
  assert.deepEqual(p.currentInbox(easier),before)
  assert.deepEqual(p.readSave(db),easier)
  assert.deepEqual(easier.claims,won.claims)
  assert.equal(p.writeSave(db,room),false)
 }
 assert.equal(count,140)
})

test('lowest persists through harder contracts and the newest safe copy wins across contract changes',()=>{
 const {db,won}=thirdWin(2),room=p.commitKitchen(db,won,['enter'])
 assert.equal(change(db,room,'invalid'),null)
 assert.equal(change(db,room,room.difficulty),null)
 db.fail.add(p.checkpoint)
 assert.equal(change(db,room,contracts[0]),null)
 assert.deepEqual(p.readSave(db),room)
 db.fail.clear()
 const home=change(db,room,contracts[0])
 db.fail.add(p.checkpoint+':backup')
 const harder=change(db,home,contracts[2])
 assert.equal(harder.difficulty,contracts[2])
 assert.equal(harder.lowest,contracts[0])
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),harder)
 assert.equal(p.ready({...harder,lowest:contracts[2]}),false)
 assert.equal(p.ready({...harder,difficulty:contracts[0]}),false)
 assert.equal(p.writeSave(db,home),false)
 assert.equal(p.writeSave(db,won),false)
 assert.equal(change(db,home,contracts[1]),null)
 assert.equal(p.ready({...harder,pool:won.pool}),false)
})

test('unlocked fourth card stays on its owner after benching and returning, no free upgrade',()=>{
 const {db,won}=thirdWin(1),room=p.commitKitchen(db,won,['enter'])
 const team=(s,ids,changes={})=>p.commitKitchen(db,s,['team',ids,changes])
 const gear=team(room,starters,{ember:'h'})
 assert.equal(p.kitchenState(gear).active.find(c=>c.key==='C').tier,'II')
 const reserve=p.kitchenState(gear).roster.slice(3)
 const swapped=team(gear,reserve)
 assert.ok(p.kitchenState(swapped).active.every(c=>c.tier==='I'))
 const kept=team(swapped,starters)
 assert.equal(p.kitchenState(kept).active.find(c=>c.key==='C').tier,'II')
 assert.equal(team(kept,starters,{aegis:'d'}),null)
 assert.equal(team(kept,starters,{ember:'u'}),null)
 assert.equal(team(kept,starters,{}),null)
 assert.equal(p.commitKitchen(db,kept,['upgrade','u']),null)
 assert.equal(p.commitKitchen(db,kept,['contract',contracts[2],true]),null)
 assert.deepEqual(p.readSave(db),kept)
})
