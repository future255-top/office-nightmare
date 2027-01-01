import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {thirdWin,memory,starters} from './inbox-fixtures.mjs'
import {fourthWin} from './query-fixtures.mjs'
import {contracts} from '../live/contracts.mjs'
import {simulateDashboard} from './dashboard-fixtures.mjs'
import {rescuable} from './catalog.mjs'
import {queryHealth} from './query-opening.mjs'
import {queryFirst} from '../live/query-rules.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
import {initial} from '../../docs/simulations/b8-campaign/length.mjs'
import {personality} from '../../docs/simulations/b8-campaign/personality.mjs'
import {queryIntent} from '../../docs/simulations/b7-query.mjs'
import {intent} from '../../docs/simulations/b4/query.mjs'

for(const [i,name] of contracts.entries())test(name+' · 35 legal parties, actual HP, gear, target order and reload',()=>{
 const {pending,done}=fourthWin(i),options=p.queryTeams(done)
 assert.equal(options.length,35)
 assert.deepEqual(p.queryTeams(pending),[])
 assert.equal(p.queryEntry(done),null)
 const hp=queryHealth(done,p.dashboardVictory(done))
 for(const ids of options){
  const team=ids.toReversed(),db=memory(done)
  const changes=team.includes('ember')?{ember:'w'}:{}
  const choice=p.previewQuery(done,team,changes)
  assert.ok(!('pile' in choice||'hand' in choice||'announcement' in choice))
  const locked=p.confirmQuery(db,done,team,changes)
  assert.equal(locked.phase,'queryOpening')
  assert.deepEqual(p.readSave(db),locked)
  const result=p.queryEntry(locked),{battle:s,announcement:plan}=result,h=s.heroes
  assert.deepEqual(p.queryEntry(p.readSave(db)),result)
  assert.equal(h.maxBoss,[140,156,161][i])
  assert.equal(h.boss,h.maxBoss)
  assert.equal(h.energy,5)
  assert.deepEqual(h.team.map(t=>t.id),team)
  assert.deepEqual(h.team.map(t=>t.hp),team.map(id=>hp[id].hp))
  assert.equal(h.hand.length,5)
  assert.equal(new Set([...h.hand,...h.pile]).size,9)
  assert.deepEqual(s.deck.map(({key,tier})=>[key,tier]),choice.active.map(c=>[c.key,c.tier]))
  if(team.includes('ember')){
   assert.equal(s.deck.find(c=>c.key==='h').tier,'II')
   assert.equal(s.deck.find(c=>c.key==='C').tier,'II')
   assert.ok(!s.deck.some(c=>c.key==='w'))
  }
  assert.deepEqual(plan.target,[0,1,2].sort((a,b)=>choice.life[b]-choice.life[a]).slice(0,2))
  assert.equal(plan.force,[9,11,12][i])
  assert.equal(plan.name,'INNER JOIN')
  if(i===2)assert.throws(()=>intent(s.opening))
  if(i===1){
   const slots=s.deck.map(({id,tier})=>({id,tier}))
   const ref=initial({hp,seed:fightSeed(47,5)},5,team,slots)
   assert.deepEqual(h,ref.heroes)
   assert.deepEqual(s.opening,ref.opening)
   assert.deepEqual(plan,queryIntent(ref))
  }
 }
})
test('actual fourth rescue in first combat slot for each route',()=>{
 for(const first of rescuable){
  const {db,done}=fourthWin(0,first),team=[done.rescued[3].toLowerCase(),'aegis','chronos']
  const s=p.confirmQuery(db,done,team)
  const h=p.queryEntry(s).battle.heroes
  assert.equal(h.team[0].id,team[0])
  assert.equal(h.team[0].hp,done.pool[6].max)
  assert.deepEqual(p.equipment(s,6),p.equipment(done,6))
  assert.equal(p.previewQuery(done,[done.route[4].toLowerCase(),...team.slice(1)]),null)
 }
})
test('512 D5 forecasts for first turn, ordinary split and DISTINCT',()=>{
 const {db,done}=fourthWin(1),{battle}=p.queryEntry(p.confirmQuery(db,done,starters))
 // Each independent seed starts before the first announcement. Once set, it stays locked.
 const {tactics,...raw}=battle
 const variants=new Set()
 for(let seed=1;seed<=512;seed++){
  const ref=structuredClone(battle)
  const actor=personality(5,seed,true,true)
  actor.begin(ref,queryIntent(ref))
  const expected=actor.change(ref,queryIntent(ref))
  const {announcement,battle:announced}=queryFirst(raw,done.difficulty,seed)
  assert.deepEqual(queryFirst(announced,done.difficulty,seed+1).announcement,announcement)
  for(const key of ['target','forces','name','force','phase','spread'])assert.deepEqual(announcement[key],expected[key])
  variants.add(announcement.name)
 }
 assert.deepEqual(variants,new Set(['5a','INNER JOIN']))
})
test('fallen Ember is unavailable, surviving participants and newly rescued hero may fight',()=>{
 const {db,won}=thirdWin(1)
 const room=p.commitKitchen(db,won,['enter'])
 const team=['chronos','aegis','ember']
 let s=p.confirmDashboard(db,p.commitKitchen(db,room,['team',team,{}]))
 const {line}=simulateDashboard({...p.dashboardEntry(s),seed:fightSeed(47,4),difficulty:s.difficulty},true,'attacker')
 for(const move of line)s=p.commitDashboard(db,s,move)
 const done=p.commitDashboardReward(db,s,{key:'h',tier:'II'})
 assert.deepEqual(p.dashboardVictory(done).down,['ember'])
 assert.equal(p.queryTeams(done).length,20)
 assert.equal(p.confirmQuery(db,done,team),null)
 assert.ok(p.queryTeams(done).every(t=>!t.includes('ember')))
 const start=p.confirmQuery(db,done,['aurora','chronos','aegis'])
 assert.ok(p.queryEntry(start))
})
test('selection, corrupted primary, stale offers, recovery and kitchen return',()=>{
 const {db,pending,done}=fourthWin(1)
 assert.equal(p.confirmQuery(db,pending,starters),null)
 assert.equal(p.confirmQuery(db,done,['aegis','aegis','ember']),null)
 assert.equal(p.confirmQuery(db,done,starters,{oracle:'Oracle-0'}),null)
 db.fail.add(p.checkpoint)
 assert.equal(p.confirmQuery(db,done,starters),null)
 assert.deepEqual(p.readSave(db),done)
 db.fail.clear()
 db.fail.add(p.checkpoint+':backup')
 const stale=p.previewKitchenReturn(db)
 const locked=p.confirmQuery(db,done,starters,{ember:'w'})
 assert.equal(p.confirmKitchenReturn(db,stale,true),null)
 assert.equal(p.writeSave(db,done),false)
 assert.equal(p.confirmQuery(db,done,starters),null)
 assert.equal(p.commitKitchen(db,locked,['contract',contracts[0]]),null)
 const broken=structuredClone(locked)
 broken.queryChoice.team.reverse()
 assert.equal(p.writeSave(db,broken),false)
 broken.queryChoice.team[1]='nox'
 assert.equal(p.ready(broken),false)
 db.setItem(p.checkpoint,JSON.stringify(broken))
 assert.deepEqual(p.readSave(db),locked)
 const plan=p.previewKitchenReturn(db)
 assert.equal(plan.from,'queryOpening')
 assert.deepEqual(plan.lost.inactive,{ember:'w'})
 assert.equal(plan.lost.upgrade,'h')
 const room=p.confirmKitchenReturn(db,plan,true)
 assert.equal(room.phase,'room')
 assert.equal(room.pool.length,6)
 assert.equal(p.writeSave(db,locked),false)
 assert.equal(p.queryEntry(room),null)
})
