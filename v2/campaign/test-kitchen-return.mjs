import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts} from '../live/contracts.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
import {thirdWin,memory,starters} from './inbox-fixtures.mjs'
import {dashboardLines} from './dashboard-lines.mjs'
import {simulateDashboard} from './dashboard-fixtures.mjs'
function setup(i=1){
 const {db,won}=thirdWin(i)
 assert.equal(p.previewKitchenReturn(db),null)
 const room=p.commitKitchen(db,won,['enter'])
 assert.equal(p.previewKitchenReturn(db),null)
 return {db,room}
}
function play(db,s,line){
 for(const move of line){
  s=p.commitDashboard(db,s,move)
  assert.ok(s,JSON.stringify(move))
 }
 return s
}
const back=db=>p.confirmKitchenReturn(db,p.previewKitchenReturn(db),true)
for(const [i,name] of contracts.entries())test(name+' · confirmation, exact slot, no forward jump and same first hand',()=>{
 const {db,room}=setup(i)
 const start=p.confirmDashboard(db,room)
 const view=()=>p.previewKitchenReturn(db)
 const other=memory(start),plan=view()
 assert.equal(p.confirmKitchenReturn(other,plan,true),null)
 assert.equal(p.confirmKitchenReturn(db,plan,false),null)
 assert.equal(p.confirmKitchenReturn(db,plan,true),null)
 assert.equal(p.confirmKitchenReturn(db,structuredClone(view()),true),null)
 const edited=view()
 edited.lost.progress=10
 assert.equal(p.confirmKitchenReturn(db,edited,true),null)
 const stale=view(),mid=play(db,start,dashboardLines[i].slice(0,7))
 assert.equal(p.confirmKitchenReturn(db,stale,true),null)
 const fresh=view()
 assert.equal(fresh.lost.progress,7)
 assert.deepEqual(p.readSave(db),mid)
 const returned=p.confirmKitchenReturn(db,fresh,true)
 assert.equal(returned.phase,'room')
 assert.equal(p.confirmKitchenReturn(db,fresh,true),null)
 assert.deepEqual(returned.discoveries,mid.discoveries)
 assert.deepEqual(returned.pool,room.pool)
 assert.deepEqual(returned.claims,room.claims)
 assert.equal(p.writeSave(db,mid),false)
 assert.equal(p.writeSave(db,start),false)
 assert.equal(p.commitKitchen(db,returned,['return',null]),null)
 const replay=p.confirmDashboard(db,returned)
 assert.deepEqual(p.dashboardEntry(replay),p.dashboardEntry(start))
 assert.equal(p.commitDashboard(db,start,dashboardLines[i][0]),null)
})
test('completed reward returns only on another win, unpaid offer is restored as pending',()=>{
 const {db,room}=setup()
 const s=play(db,p.confirmDashboard(db,room),dashboardLines[1])
 const first=memory(s),r=back(first)
 assert.deepEqual(r.rescued,room.rescued)
 assert.equal(play(first,p.confirmDashboard(first,r),dashboardLines[1]).phase,'free4')
 const paid=p.commitDashboardReward(db,s,{key:'h',tier:'II'})
 const plan=p.previewKitchenReturn(db)
 assert.equal(plan.lost.upgrade,'h')
 assert.deepEqual(plan.lost.rescued,[paid.route[3]])
 assert.equal(plan.lost.won,true)
 const returned=p.confirmKitchenReturn(db,plan,true)
 assert.equal(returned.claims.length,2)
 assert.equal(p.kitchenState(returned).book.stage,3)
 assert.deepEqual(returned.discoveries,paid.discoveries)
 assert.deepEqual(returned.pool,room.pool)
 assert.equal(p.writeSave(db,paid),false)
 const repeat=p.confirmDashboard(db,returned)
 assert.deepEqual(p.dashboardClaim(repeat),{stage:4,previous:'h',confirmed:null})
 const done=play(db,repeat,dashboardLines[1])
 assert.equal(done.phase,'dashboardDone')
 assert.deepEqual(p.dashboardRewards(done),[])
 assert.deepEqual(p.dashboardVictory(done),p.dashboardVictory(paid))
 assert.deepEqual(p.readSave(db),done)
 assert.equal(p.commitDashboardReward(db,done,{key:'u',tier:'II'}),null)
 assert.equal(p.ready({...done,phase:'free4',claims:room.claims}),false)
 assert.equal(p.ready({...done,claims:[...room.claims,{key:'u',kind:'II'}]}),false)
})
test('different winners can replace the one local upgrade, no extra grant or rescue',()=>{
 const {db,room}=setup(0)
 const s=play(db,p.confirmDashboard(db,room),dashboardLines[0])
 p.commitDashboardReward(db,s,{key:'h',tier:'II'})
 const returned=back(db)
 const team=['elixir','chronos','aegis']
 const chosen=p.commitKitchen(db,returned,['team',team,{}])
 const start=p.confirmDashboard(db,chosen)
 const begin={...p.dashboardEntry(start),difficulty:contracts[0],seed:fightSeed(47,4)}
 const again=play(db,start,simulateDashboard(begin,true,'experienced').line)
 assert.equal(again.phase,'free4')
 assert.ok(!p.dashboardRewards(again).some(x=>x.key==='h'))
 const done=p.commitDashboardReward(db,again,{key:'x',tier:'II'})
 assert.deepEqual(p.dashboardClaim(done),{stage:4,previous:'h',confirmed:'x'})
 assert.equal(done.claims.length,3)
 assert.equal(done.rescued.length,4)
 assert.equal(p.dashboardInventory(done,'ember').find(c=>c.key==='h').tier,'I')
 const onceMore=back(db)
 assert.equal(p.dashboardClaim(p.confirmDashboard(db,onceMore)).previous,'x')
})
test('retry, prior minimum, last kitchen loadout and degraded storage',()=>{
 const {db,room}=setup(2)
 const home=p.commitKitchen(db,room,['contract',contracts[0]])
 const hard=p.commitKitchen(db,home,['contract',contracts[2]])
 const gear=p.commitKitchen(db,hard,['team',starters,{ember:'h'}])
 let s=p.confirmDashboard(db,gear)
 for(let i=0;i<20&&p.currentDashboard(s).battle.outcome==='active';i++)s=play(db,s,[['end']])
 assert.equal(p.currentDashboard(s).battle.outcome,'loss')
 const lost=memory(s)
 assert.equal(back(lost).phase,'room')
 s=play(db,s,[['retry',['oracle','aegis','chronos'],{},'energy']])
 const plan=p.previewKitchenReturn(db)
 assert.equal(plan.lost.attempt,1)
 assert.equal(plan.restored.lowest,contracts[0])
 assert.deepEqual(plan.restored.team,starters)
 const before=[...db.slots]
 db.fail.add(p.checkpoint)
 assert.equal(p.confirmKitchenReturn(db,plan,true),null)
 assert.deepEqual([...db.slots],before)
 for(const blocked of [p.safeCheckpoint,p.checkpoint+':backup']){
  const branch=memory(s)
  branch.fail.add(blocked)
  let warnings=0
  const room=p.confirmKitchenReturn(branch,p.previewKitchenReturn(branch),true,()=>warnings++)
  assert.equal(warnings,1)
  branch.slots.delete(p.checkpoint)
  assert.deepEqual(p.readSave(branch),room)
  assert.equal(room.difficulty,contracts[2])
  assert.equal(room.lowest,contracts[0])
  assert.deepEqual(p.kitchenState(room).inactive,{ember:'h'})
  assert.equal(p.writeSave(branch,s),false)
  const fresh=p.confirmDashboard(branch,room)
  assert.equal(p.currentDashboard(fresh).aid,'none')
 }
})
