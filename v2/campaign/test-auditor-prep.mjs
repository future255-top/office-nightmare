import test from 'node:test'
import assert from 'node:assert/strict'
import {firstRoutes} from '../../docs/simulations/b1-routes.mjs'
import {initialBook} from './progression.mjs'
import {poolIds,rescueHealth} from './opening-rewards.mjs'
import {auditorRoster,auditorLoadout} from './auditor-prep.mjs'
import {auditorPlan,previewAuditor,auditorNotice} from './path.mjs'
import {recruit} from '../../docs/simulations/k29-injury.mjs'

function trial(route,down=[]){
 const p={route,rescued:route.slice(),discoveries:[]}
 p.pool=poolIds(p).map(id=>{
  const h=recruit(rescueHealth(id))
  if(down.includes(id)){h.hp=Math.ceil(h.max/2);h.wound=true}
  return h
 })
 const win={book:{...initialBook(),stage:8},down,inactive:{}}
 return {p,win}
}
test('seven rescue orders, mandatory Hex in any slot, no permanent upgrade',()=>{
 let total=0
 for(const route of firstRoutes){
  const {p,win}=trial(route)
  const before=structuredClone({p,win})
  const plan=auditorRoster(p,win)
  assert.equal(plan.teams.length,36)
  assert.equal(plan.mandatory,'hex')
  assert.equal(new Set(plan.teams.map(t=>t.slice().sort().join())).size,36)
  for(const trio of plan.teams){
   assert.ok(trio.includes('hex'))
   for(let i=0;i<3;i++){
    const team=trio.filter(id=>id!=='hex')
    team.splice(i,0,'hex')
    const gear=auditorLoadout(p,win,team,{})
    assert.equal(gear.temporaryKey,'Hex-0')
    assert.deepEqual(gear.team,team)
    assert.equal(gear.active.filter(c=>c.tier==='II').length,1)
    assert.equal(gear.active.length,9)
    assert.equal('hand' in gear,false)
    total++
   }
  }
  assert.equal(auditorLoadout(p,win,['chronos','aegis','ember'],{}),null)
  assert.equal(auditorLoadout(p,win,['hex','hex','ember'],{}),null)
  assert.deepEqual({p,win},before)
 }
 assert.equal(total,756)
})
test('only a newly fallen Hex recovers, other casualties and older wounds stay in force',()=>{
 for(const down of [['hex'],['hex','volt'],['nox','volt']]){
  const {p,win}=trial(firstRoutes[0],down)
  const before=structuredClone({p,win})
  const plan=auditorRoster(p,win)
  const n=9-down.filter(id=>id!=='hex').length
  assert.equal(plan.teams.length,n*(n-1)/2)
  assert.equal(plan.recovered,down.includes('hex'))
  assert.ok(plan.teams.every(t=>!t.includes('volt')||!down.includes('volt')))
  if(plan.recovered)assert.deepEqual(plan.hp.hex,{hp:Math.ceil(rescueHealth('hex')/2),wound:false,down:false})
  assert.deepEqual({p,win},before)
 }
 const {p,win}=trial(firstRoutes[0],['hex'])
 win.down=[]
 assert.equal(auditorRoster(p,win).hp.hex.wound,true)
 assert.equal(auditorRoster(p,win).recovered,false)
})
test('a ranked card in reserve prevents a free story rank, and the attack remains equipped',()=>{
 const {p,win}=trial(firstRoutes[2])
 const team=['aegis','hex','chronos']
 win.book.owned['hex-dodatok']={tier:'III',branch:'A'}
 const gear=auditorLoadout(p,win,team,{})
 assert.equal(gear.temporaryKey,null)
 assert.ok(!gear.active.some(c=>c.key==='Hex-3'))
 assert.throws(()=>auditorLoadout(p,win,team,{hex:'Hex-0'}))
 const changed=auditorLoadout(p,win,team,{hex:'Hex-2'})
 assert.equal(changed.active.find(c=>c.key==='Hex-3').branch,'A')
 assert.equal(changed.temporaryKey,null)
})
test('no advance or notice on premature saves',()=>{
 assert.equal(auditorPlan({phase:'prize8'}),null)
 assert.equal(previewAuditor({phase:'meetingDone'},['aegis','hex','ember']),null)
 assert.equal(auditorNotice({phase:'room2'}),null)
 assert.equal(auditorPlan({phase:'firewallDone'}),null)
})

test('actual seventh claim gives a notice, eighth claim enables preview only',async()=>{
 const p=await import('./path.mjs')
 const {seventhWin}=await import('./firewall-fixtures.mjs')
 const {firewallLines}=await import('./firewall-lines.mjs')
 const {memory}=await import('./inbox-fixtures.mjs')
 const {db,done}=seventhWin(0)
 const {team,line}=firewallLines[0]
 assert.deepEqual(auditorNotice(done),{stage:9,required:'hex'})
 assert.equal(auditorPlan(done),null)
 const start=p.confirmFirewall(db,done,team)
 const mid={...start,phase:'firewall',firewallLog:{v:1,events:line.slice(0,-1)}}
 mid.discoveries=[...new Set([...mid.discoveries,...p.currentFirewall(mid).found])]
 const storage=memory(mid),win=p.commitFirewall(storage,mid,line.at(-1))
 assert.equal(auditorPlan(win),null)
 const final=p.commitFirewallReward(storage,win,p.firewallRewards(win)[0])
 const plan=auditorPlan(final)
 assert.equal(plan.teams.length,36)
 assert.equal(previewAuditor(final,plan.teams[0]).temporaryKey,'Hex-0')
 assert.equal(previewAuditor(final,['ember','aegis','chronos']),null)
 assert.deepEqual(p.readSave(storage),final)
 const changed=structuredClone(final)
 changed.pool[0].hp--
 assert.equal(auditorPlan(changed),null)
})
