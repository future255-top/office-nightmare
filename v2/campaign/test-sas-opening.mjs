import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {fifthWin} from './sas-fixtures.mjs'
import {memory} from './inbox-fixtures.mjs'
import {sasHealth} from './sas-opening.mjs'
import {initial} from '../../docs/simulations/b8-campaign/length.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
import {contracts} from '../live/contracts.mjs'

for(const [i,name] of contracts.entries())test(name+' · SAS entry, healthy roster, price and persisted first target',()=>{
 const {db,pending,done}=fifthWin(i),options=p.sasTeams(done)
 assert.equal(options.length,[56,35,35][i])
 assert.deepEqual(p.sasTeams(pending),[])
 const win=p.queryVictory(done),hp=sasHealth(done,win)
 const fifth=done.rescued[4].toLowerCase()
 assert.ok(options.some(team=>team.includes(fifth)))
 for(const team of options){
  assert.ok(team.every(id=>!win.down.includes(id)))
  const gear=p.previewSas(done,team)
  assert.ok(!('pile' in gear||'hand' in gear||'announcement' in gear))
  const {battle:s,announcement:a}=p.sasEntry({...done,phase:'sasOpening',sasChoice:{team,changes:{}}})
  assert.equal(s.heroes.boss,[144,160,165][i])
  assert.equal(s.heroes.energy,5)
  assert.deepEqual(s.heroes.team.map(t=>t.hp),team.map(id=>hp[id].hp))
  assert.equal(s.heroes.hand.length,5)
  assert.equal(new Set([...s.heroes.hand,...s.heroes.pile]).size,9)
  assert.deepEqual(s.deck.map(c=>[c.key,c.tier]),gear.active.map(c=>[c.key,c.tier]))
  assert.equal(a.name,'Opakovaný výpočet')
  assert.equal(a.carrier,a.primary)
  assert.deepEqual(a.target,[a.primary])
  assert.equal(a.forces[a.primary],[11,13,14][i])
  if(i===1){
   const ref=initial({hp,seed:fightSeed(47,6)},6,team,s.deck.map(({id,tier})=>({id,tier})))
   assert.deepEqual(s.heroes,ref.heroes)
   assert.deepEqual(s.opening,ref.opening)
  }
 }
 const team=options.find(t=>t.includes(fifth)).toReversed()
 assert.equal(p.confirmSas(db,done,[team[0],team[0],team[1]]),null)
 assert.equal(p.confirmSas(db,done,[done.route[5].toLowerCase(),...team.slice(1)]),null)
 assert.equal(p.confirmSas(db,done,team,{[team[0]]:'unknown'}),null)
 const store=memory(done),locked=p.confirmSas(store,done,team)
 assert.equal(locked.phase,'sasOpening')
 assert.deepEqual(p.readSave(store),locked)
 assert.deepEqual(p.sasEntry(p.readSave(store)),p.sasEntry(locked))
 assert.equal(p.confirmSas(store,done,team),null)
 assert.equal(p.writeSave(store,{...locked,sasChoice:{team:options[0],changes:{}}}),false)
 assert.equal(p.writeSave(store,{...locked,sasLog:{v:1,events:[]}}),false)
 const preview=p.previewKitchenReturn(store)
 assert.equal(preview.from,'sasOpening')
 assert.deepEqual(preview.lost.team,team)
 assert.equal(p.confirmKitchenReturn(store,preview,true).phase,'room')
})
