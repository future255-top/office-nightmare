import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {seventhWin} from './firewall-fixtures.mjs'
import {firewallAttempt,firewallHealth} from './firewall-opening.mjs'
import {contracts} from '../live/contracts.mjs'
import {initial} from '../../docs/simulations/b8-campaign/length.mjs'
import {prototype} from '../../docs/simulations/b8-campaign/prototypes.mjs'

for(const [i,name] of contracts.entries())test(name+' · Firewall loadouts, deal and saved specialization',()=>{
 const {db,win,done,offer}=seventhWin(i,i===0?'A':'B')
 assert.deepEqual(p.firewallTeams(win),[])
 assert.equal(p.confirmFirewall(db,win,['aegis','chronos','ember']),null)
 const teams=p.firewallTeams(done),victory=p.meetingVictory(done),hp=firewallHealth(done,victory)
 const n=10-victory.down.length
 assert.equal(teams.length,n*(n-1)*(n-2)/6)
 let count=0,chosen
 for(const team of teams){
  assert.ok(team.every(id=>!hp[id].down))
  const gear=p.previewFirewall(done,team)
  assert.ok(!('hand' in gear))
  const {battle:s,seed,announcement:a}=firewallAttempt(done,gear)
  assert.equal(s.heroes.boss,[142,158,163][i])
  assert.equal(s.heroes.energy,5)
  assert.deepEqual(s.heroes.team.map(t=>t.hp),gear.life)
  assert.equal(s.heroes.hand.length,5)
  assert.equal(new Set([...s.heroes.hand,...s.heroes.pile]).size,9)
  assert.ok(['attack','shield'].includes(a.protocol))
  assert.equal(s.heroes.ward,a.protocol==='shield'?8:0)
  assert.equal(a.phase,1)
  const slot=s.deck.find(c=>c.key===offer.key)
  if(slot){
   assert.equal(slot.tier,'II')
   assert.equal(slot.branch,offer.branch)
   assert.ok(slot.d2&&slot.d3)
   chosen=team
   count++
  }
  if(i===1){
   const slots=s.deck.map(({id,tier,branch})=>({id,tier,branch}))
   const ref=prototype('Firewall',seed,true).startProtocols(initial({hp,seed},'Firewall',team,slots))
   assert.deepEqual(s.heroes,ref.heroes)
   assert.equal(a.protocol,ref.opening.protocol)
  }
 }
 console.log(name,{teams:teams.length,specialized:count})
 assert.ok(count>0)
 assert.equal(p.previewFirewall(done,[chosen[0],chosen[0],chosen[1]]),null)
 assert.equal(p.previewFirewall(done,chosen,{bogus:'x'}),null)
 db.fail.add(p.checkpoint)
 assert.equal(p.confirmFirewall(db,done,chosen),null)
 assert.deepEqual(p.readSave(db),done)
 db.fail.clear()
 db.fail.add(p.checkpoint+':backup')
 const start=p.confirmFirewall(db,done,chosen)
 assert.equal(start.phase,'firewallOpening')
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),start)
 assert.deepEqual(p.firewallEntry(start),p.firewallEntry(p.readSave(db)))
 assert.equal(p.confirmFirewall(db,start,chosen),null)
 assert.equal(p.writeSave(db,{...start,firewallChoice:{team:chosen.slice().reverse(),changes:{}}}),false)
 assert.equal(p.ready({...start,firewallLog:{v:1,events:[]}}),false)
 assert.equal(p.ready({...start,difficulty:contracts[(i+1)%3]}),false)
 assert.equal(p.writeSave(db,done),false)
})
