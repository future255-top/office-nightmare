import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {memory} from './inbox-fixtures.mjs'
import {seventhWin} from './firewall-fixtures.mjs'
import {firewallLines} from './firewall-lines.mjs'
import {canWaive} from '../live/auditor-rules.mjs'
import {contracts} from '../live/contracts.mjs'

function complete(i){
 const {db,done}=seventhWin(i),fw=firewallLines[i]
 let current=p.confirmFirewall(db,done,fw.team)
 for(const m of fw.line)current=p.commitFirewall(db,current,m)
 return p.commitFirewallReward(db,current,p.firewallRewards(current)[0])
}
for(const [i,name] of contracts.entries())test(name+' · Grand Auditor entry, reload, stale team and return',()=>{
 const final=complete(i),db=memory(final),[team,other]=p.auditorPlan(final).teams
 assert.equal(p.confirmAuditor(db,final,['chronos','ember','aegis']),null)
 db.fail.add(p.checkpoint)
 assert.equal(p.confirmAuditor(db,final,team),null)
 assert.deepEqual(p.readSave(db),final)
 db.fail.clear()
 const locked=p.confirmAuditor(db,final,team)
 assert.equal(locked.phase,'auditorOpening')
 const {battle,choice,announcement}=p.auditorEntry(locked)
 assert.deepEqual(p.auditorEntry(p.readSave(db)),{battle,choice,announcement})
 assert.equal(battle.heroes.boss,[151,168,173][i])
 assert.equal(announcement.name,'Záznam o pochybení')
 assert.equal(announcement.force,[14,16,17][i])
 assert.equal(battle.heroes.hand.length,5)
 assert.equal(choice.temporaryKey,'Hex-0')
 assert.equal(battle.deck.find(c=>c.key==='Hex-0').tier,'II')
 assert.ok(p.auditorInventory(locked,'hex').some(c=>c.temporary))
 assert.equal(canWaive(battle,announcement),false)
 assert.ok(canWaive(battle,{bonus:4}))
 assert.ok(!canWaive({...battle,hexUsed:true},{bonus:4}))
 assert.ok(!canWaive({...battle,tactics:{variant:'9b'}},{bonus:4}))
 assert.equal(p.confirmAuditor(db,final,other),null)
 assert.equal(p.writeSave(db,{...locked,auditorChoice:{team:other,changes:{}}}),false)
 assert.equal(p.ready({...locked,auditorLog:{events:[]}}),false)
 assert.equal(p.ready({...locked,auditorChoice:{...locked.auditorChoice,hand:[]}}),false)
 const pre=p.previewKitchenReturn(db)
 assert.deepEqual(pre.lost.victories,[7,8])
 assert.equal(pre.from,locked.phase)
 assert.equal(p.confirmKitchenReturn(db,pre,true).phase,'room2')
})
