import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {seventhWin,simulateFirewall} from './firewall-fixtures.mjs'
import {firewallLines} from './firewall-lines.mjs'
import {meetingLines} from './meeting-lines.mjs'
import {memory} from './inbox-fixtures.mjs'
import {contracts} from '../live/contracts.mjs'
import {firewallAttempt} from './firewall-opening.mjs'

// Restore a real command prefix and commit its final action through storage.
// check-platform separately saves every individual command on all contracts.
function prefix(start,line){
 const mid={...start,phase:'firewall',firewallLog:{v:1,events:line.slice(0,-1)}}
 const frame=p.currentFirewall(mid)
 assert.equal(frame.battle.outcome,'active')
 mid.discoveries=[...new Set([...mid.discoveries,...frame.found])]
 assert.ok(p.ready(mid))
 return mid
}
for(const [i,name] of contracts.entries())test(name+' · victory without extra rescue, a single claim and restored kitchen',()=>{
 const {db,done}=seventhWin(i),{team,line}=firewallLines[i]
 const locked=p.confirmFirewall(db,done,team)
 assert.equal(p.commitFirewall(db,locked,['draw']),null)
 assert.equal(p.commitFirewall(db,locked,['retry',team,{},'none']),null)
 const opening=p.previewKitchenReturn(db)
 assert.deepEqual(opening.lost.victories,[7])
 assert.equal(opening.visit,2)
 const mid=p.commitFirewall(db,locked,line[0])
 assert.equal(p.confirmKitchenReturn(db,opening,true),null)
 assert.equal(p.firewallEntry(mid),null)
 assert.equal(p.commitFirewall(db,locked,line[0]),null)
 db.fail.add(p.checkpoint+':backup')
 const next=p.commitFirewall(db,mid,line[1])
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),next)
 const before=prefix(locked,line),store=memory(before)
 store.fail.add(p.checkpoint)
 assert.equal(p.commitFirewall(store,before,line.at(-1)),null)
 assert.deepEqual(p.readSave(store),before)
 store.fail.clear()
 const win=p.commitFirewall(store,before,line.at(-1))
 assert.equal(win.phase,'prize8')
 assert.equal(p.commitFirewall(store,win,['end']),null)
 assert.deepEqual(win.rescued,done.rescued)
 assert.equal(win.pool.length,10)
 assert.equal(win.claims.length,5)
 const result=p.firewallVictory(win)
 assert.equal(result.book.stage,8)
 assert.deepEqual(result.book.pending,team)
 assert.equal(result.hero,undefined)
 const broken=structuredClone(win)
 broken.firewallLog.events.pop()
 assert.equal(p.ready(broken),false)
 const forged=structuredClone(win)
 forged.pool[0].hp--
 assert.equal(p.ready(forged),false)
 const pending=memory(win)
 const unpaid=p.confirmKitchenReturn(pending,p.previewKitchenReturn(pending),true)
 assert.equal(unpaid.phase,'room2')
 assert.equal(unpaid.secondKitchen.events.at(-1).length,2)
 const options=p.firewallRewards(win)
 const offer=options.find(o=>i===2?o.tier==='II':o.branch===(i?'B':'A'))
 assert.ok(offer)
 assert.equal(p.commitFirewallReward(store,win,{...offer,branch:'C'}),null)
 store.fail.add(p.checkpoint)
 assert.equal(p.commitFirewallReward(store,win,offer),null)
 assert.deepEqual(p.readSave(store),win)
 store.fail.clear()
 store.fail.add(p.checkpoint+':backup')
 const paid=p.commitFirewallReward(store,win,offer)
 assert.equal(paid.phase,'firewallDone')
 store.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(store),paid)
 assert.equal(paid.claims.length,6)
 assert.equal(p.firewallVictory(paid).book.pending,null)
 assert.equal(p.commitFirewallReward(store,paid,offer),null)
 assert.deepEqual(p.firewallRewards(paid),[])
 const {text,...identity}=offer
 assert.deepEqual(p.firewallClaim(paid).confirmed,identity)
 const other=structuredClone(paid)
 other.claims[5].branch=i===0?'B':'A'
 assert.equal(p.writeSave(store,other),false)
 const back=p.previewKitchenReturn(store)
 assert.deepEqual(back.lost.victories,[7,8])
 assert.deepEqual(back.lost.rescued,done.route.slice(6))
 assert.deepEqual(back.lost.upgrades,[p.meetingVictory(done).choice,identity])
 const room=p.confirmKitchenReturn(store,back,true)
 assert.equal(room.phase,'room2')
 assert.equal(room.claims.length,4)
 assert.equal(room.pool.length,9)
 assert.deepEqual(room.discoveries,paid.discoveries)
 store.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(store),room)
 assert.equal(p.writeSave(store,paid),false)
 assert.equal(p.confirmKitchenReturn(store,back,true),null)
 const changed=structuredClone(room)
 changed.secondKitchen.events.at(-1)[2].choice.branch='C'
 assert.equal(p.ready(changed),false)
 if(i!==0)return
 store.fail.clear()
 let again=p.confirmMeeting(store,room)
 for(const move of meetingLines[i].line)again=p.commitMeeting(store,again,move)
 assert.equal(again.phase,'meetingDone')
 assert.deepEqual(again.claims,done.claims)
 const start=p.confirmFirewall(store,again,team)
 assert.deepEqual(p.firewallClaim(start).previous,identity)
 const prior=prefix(start,line)
 const restored=p.commitFirewall(memory(prior),prior,line.at(-1))
 assert.deepEqual(restored.claims,paid.claims)
 assert.deepEqual(p.firewallVictory(restored).book,p.firewallVictory(paid).book)
 // A different team cannot take the old Chronos upgrade.
 assert.equal(offer.key,'r')
 const defeated=['aegis','ember','elixir']
 const attempt=firewallAttempt(again,p.previewFirewall(again,defeated))
 const defeat=simulateFirewall({...attempt,difficulty:name})
 assert.equal(defeat.s.outcome,'loss')
 const lostPrefix=prefix(p.confirmFirewall(memory(again),again,defeated),defeat.line)
 const lost=p.commitFirewall(memory(lostPrefix),lostPrefix,defeat.line.at(-1))
 assert.equal(p.currentFirewall(lost).battle.outcome,'loss')
 assert.deepEqual(p.firewallRewards(lost),[])
 assert.deepEqual(p.firewallClaim(lost).previous,identity)
 assert.equal(lost.claims.length,5)
 const alt=['ember','volt','nox']
 const fight=firewallAttempt(again,p.previewFirewall(again,alt))
 const run=simulateFirewall({...fight,difficulty:name})
 assert.equal(run.s.outcome,'win')
 const switched=p.confirmFirewall(memory(again),again,alt)
 const tail=prefix(switched,run.line),slot=memory(tail)
 const fresh=p.commitFirewall(slot,tail,run.line.at(-1))
 assert.equal(fresh.phase,'prize8')
 assert.ok(!p.firewallRewards(fresh).some(o=>o.key===offer.key))
 assert.equal(p.commitFirewallReward(slot,fresh,p.firewallRewards(fresh)[0]).claims.length,6)
})
test('retry owns its new team and assistance, no extra energy after turn two',()=>{
 const {db,done}=seventhWin(0)
 let lost=p.confirmFirewall(db,done,firewallLines[0].team)
 assert.equal(p.firewallRetryOptions(lost),null)
 for(let n=0;n<40&&p.currentFirewall(lost).battle.outcome==='active';n++)
  lost=p.commitFirewall(db,lost,['end'])
 assert.equal(p.currentFirewall(lost).battle.outcome,'loss')
 assert.deepEqual(p.firewallRetryOptions(lost),p.firewallTeams(done))
 const team=['aegis','chronos','ember']
 const gear=p.firewallRetryOptions(lost,team)
 assert.equal(p.commitFirewall(db,lost,['retry',team,{},['card','bad']]),null)
 for(const help of gear.help.filter(h=>!Array.isArray(h)||h[1]===gear.active[0].key)){
  const branch=memory(lost)
  const retry=p.commitFirewall(branch,lost,['retry',team,{},help])
  const frame=p.currentFirewall(retry)
  assert.equal(frame.attempt,1)
  assert.deepEqual(frame.choice.team,team)
  assert.equal(p.writeSave(branch,lost),false)
  const h=frame.battle.heroes
  if(Array.isArray(help))assert.ok(h.hand.includes(help[1]))
  assert.equal(h.hand.length,5)
  assert.equal(h.energy,help==='energy'?6:5)
  const two=p.commitFirewall(branch,retry,['end'])
  assert.equal(p.currentFirewall(two).battle.heroes.energy,help==='energy'?6:5)
  const three=p.commitFirewall(branch,two,['end'])
  assert.equal(p.currentFirewall(three).battle.heroes.energy,5)
 }
})
