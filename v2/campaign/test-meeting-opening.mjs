import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {secondRoom} from './meeting-fixtures.mjs'
import {meetingAttempt} from './meeting-opening.mjs'
import {contracts} from '../live/contracts.mjs'
import {initial} from '../../docs/simulations/b8-campaign/length.mjs'
import {initialHealth} from '../../docs/simulations/b5/recovery.mjs'

for(const [i,name] of contracts.entries())test(name+' · locked kitchen, 84 trios, one saved vote',()=>{
 const {db,room}=secondRoom(i)
 assert.equal(p.meetingEntry(room),null)
 const teams=p.kitchenTeams(room)
 assert.equal(teams.length,84)
 for(const team of teams){
  const gear=p.previewKitchen(room,team)
  const {battle:s,announcement:a,seed}=meetingAttempt(room,gear)
  assert.equal(s.heroes.boss,[137,152,157][i])
  assert.equal(s.heroes.energy,5)
  assert.equal(s.heroes.hand.length,5)
  assert.equal(new Set([...s.heroes.hand,...s.heroes.pile]).size,9)
  assert.deepEqual(s.deck.map(c=>[c.key,c.tier]),gear.active.map(c=>[c.key,c.tier]))
  assert.equal(a.name,'Tichý súhlas')
  assert.equal(a.needed,2)
  assert.equal(a.forces[a.target[0]],[22,26,27][i])
  assert.deepEqual(s.heroes.team.map(t=>t.id),team)
  if(i===1){
   const hp=initialHealth(room.rescued.map(x=>x.toLowerCase()))
   const ref=initial({hp,seed},7,team,s.deck.map(({id,tier})=>({id,tier})))
   assert.deepEqual(s.heroes,ref.heroes)
   assert.deepEqual(s.opening,ref.opening)
  }
 }
 const team=[room.rescued.at(-1).toLowerCase(),'ember','chronos']
 const chosen=p.commitKitchen(db,room,['team',team,{ember:'w'}])
 assert.equal(p.confirmMeeting(db,room),null)
 db.fail.add(p.checkpoint)
 assert.equal(p.confirmMeeting(db,chosen),null)
 assert.deepEqual(p.readSave(db),chosen)
 db.fail.clear()
 db.fail.add(p.checkpoint+':backup')
 const start=p.confirmMeeting(db,chosen)
 assert.equal(start.phase,'meetingOpening')
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),start)
 const entry=p.meetingEntry(start)
 assert.deepEqual(entry.battle.heroes.team.map(t=>t.id),team)
 assert.ok(!entry.battle.deck.some(c=>c.key==='w'))
 assert.deepEqual(p.meetingEntry(p.readSave(db)),entry)
 assert.deepEqual(p.equipment(start,2),p.equipment(chosen,2))
 assert.equal(p.confirmMeeting(db,start),null)
 assert.equal(p.commitKitchen(db,start,['contract',contracts[(i+1)%3]]),null)
 assert.equal(p.writeSave(db,chosen),false)
 assert.equal(p.ready({...start,meetingLog:{v:1,events:[]}}),false)
 assert.equal(p.ready({...start,difficulty:contracts[(i+1)%3]}),false)
})
