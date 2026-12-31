import test from 'node:test'
import assert from 'node:assert/strict'
import {winInbox,inboxLog} from './b7-inbox-fixture.mjs'
import {rules as kitchenRules} from './b7-kitchen.mjs'
import {prepareDashboard,rules as entryRules} from './b7-dashboard-entry.mjs'
import {dashboardBattle,dashboardIntent,stepDashboardCard,replayDashboard,rules} from './b7-dashboard.mjs'

const team=['aegis','chronos','ember'],choice={kind:'heal'}
const inbox=winInbox(),stop=prepareDashboard(inbox)
const entry={rules:entryRules,kitchen:{rules:kitchenRules,inbox,team,choice}}
const reload=x=>JSON.parse(JSON.stringify(x))
const start=(ids=team)=>dashboardBattle(stop.start(ids,choice))
const cast=(s,...move)=>stepDashboardCard(s,move).state

test('B7.3b · a real upgraded strike can break either crystal or spend the ward',()=>{
 const first=start(),before=reload(first)
 for(const [target,boss,ward,force,lost,excess] of [
  ['boss',144,0,20,6,0],['filter',150,2,14,8,2],['dax',150,2,20,8,2]]){
  const {state:s,hits}=stepDashboardCard(first,['a',target])
  assert.deepEqual([s.heroes.boss,s.heroes.ward,dashboardIntent(s).force],[boss,ward,force])
  assert.deepEqual([hits[0].lost,hits[0].excess,hits[0].blocked],[lost,excess,target==='boss'?4:0])
  assert.deepEqual([s.heroes.energy,s.heroes.charge,s.discard],[3,1,['a']])
  if(target!=='boss'){
   assert.throws(()=>cast(s,'d',target))
   assert.ok(!dashboardIntent(s).playerTargets.includes(target))
  }
 }
 assert.deepEqual(first,before)
})

test('B7.3b · partial damage, overkill, weakening and spent ward are independent',()=>{
 const paid=cast(cast(start(),'w'),'d','filter')
 assert.deepEqual([paid.opening.crystals.filter,dashboardIntent(paid).force],[4,17])
 const broken=cast(paid,'a','filter')
 assert.deepEqual([broken.heroes.boss,broken.heroes.ward,dashboardIntent(broken).force],[150,2,11])
 const empty=cast(cast(start(),'d','boss'),'a','dax')
 assert.deepEqual([empty.heroes.boss,empty.heroes.ward],[150,0])
})

test('B7.3b · one payment for a chain, no spill or retarget after breakage',()=>{
 const plan=prepareDashboard(winInbox(inboxLog('Volt')))
 const s=dashboardBattle(plan.start(['aegis','chronos','volt'],choice))
 const {hits,state}=stepDashboardCard(s,['Volt-1','filter'])
 assert.deepEqual(hits.map(h=>h.lost),[4,4])
 assert.deepEqual([state.heroes.energy,state.heroes.charge,state.heroes.boss,state.heroes.round.played.volt],[2,2,150,1])
 const second=cast(state,'Volt-0','dax')
 assert.deepEqual([second.opening.crystals.dax,second.heroes.boss,second.heroes.ward],[1,149,0])
})

test('B7.3b · curse and delayed fire remain on the boss, support cannot be pointed at crystals',()=>{
 const initial=start(['aegis','elixir','hex'])
 const {hits,state}=stepDashboardCard(initial,['Hex-0','filter'])
 assert.deepEqual(hits.map(h=>h.target),['filter','boss'])
 assert.deepEqual([state.heroes.boss,state.heroes.ward],[149,4])
 for(const move of [['l','filter'],['Hex-1','boss'],['Hex-0'],['Hex-0',0],['d','boss',0],['d','other'],['end']])
  assert.throws(()=>stepDashboardCard(initial,move))
 assert.throws(()=>cast(start(),'h','dax'))
 assert.deepEqual(cast(start(),'h').heroes.fire,[4,4])
})

test('B7.3b · opening log is isolated, versioned and restores after each card',()=>{
 const moves=[['w'],['d','filter'],['a','filter'],['r'],['h']]
 const log={rules,entry,moves}
 const {initial,steps,final}=replayDashboard(log)
 for(let n=0;n<=moves.length;n++){
  const saved=reload({...log,moves:moves.slice(0,n)})
  const s=replayDashboard(saved).final
  assert.deepEqual(s,n?steps[n-1].state:initial)
  assert.deepEqual(moves.slice(n).reduce((a,m)=>stepDashboardCard(a,m).state,s),final)
 }
 for(const patch of [{crystals:{}},{rules:'other'},{moves:[['r'],['r']]},{moves:[['end']]}])
  assert.throws(()=>replayDashboard({...log,...patch}))
})
