import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts} from '../live/contracts.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
import {rescuable} from './catalog.mjs'
import {thirdWin,memory,starters} from './inbox-fixtures.mjs'
import {dashboardFirst} from './dashboard-opening.mjs'
import {initial} from '../../docs/simulations/b8-campaign/length.mjs'
import {initialHealth} from '../../docs/simulations/b5/recovery.mjs'
import {dashboardIntent} from '../../docs/simulations/b7-dashboard.mjs'
import {intent} from '../../docs/simulations/b4/dashboard.mjs'
import {aim} from '../../docs/simulations/b8-campaign/novice.mjs'
import {personality} from '../../docs/simulations/b8-campaign/personality.mjs'
function mix(n){
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return (n^(n>>>16))>>>0
}
function setup(i,first){
 const {db,won}=thirdWin(i,first)
 const room=p.commitKitchen(db,won,['enter'])
 assert.equal(p.dashboardEntry(room),null)
 return {db,room}
}
function checkDay(base,seed,actual){
 const actor=personality(4,seed,true,true)
 actor.begin(base,dashboardIntent(base))
 const plan=actor.change(base,dashboardIntent(base))
 const to=aim(2,base.heroes.team,plan,{},mix(seed+1)/2**32)
 if(to!==null)base.redirect=to
 const expected=actor.change(base,dashboardIntent(base))
 for(const key of ['target','forces','name','force','phase','playerTargets'])
  assert.deepEqual(actual[key],expected[key])
}
for(const [i,name] of contracts.entries())test(name+' · equipped team, five energy, two crystals and reproducible hand',()=>{
 let count=0
 for(const first of rescuable){
  const {room}=setup(i,first)
  for(const ids of p.kitchenTeams(room)){
   const team=ids.toReversed()
   const db=memory(room),changes=team.includes('ember')?{ember:'h'}:{}
   const chosen=p.commitKitchen(db,room,['team',team,changes])??room
   const locked=p.confirmDashboard(db,chosen)
   assert.equal(locked.phase,'dashboardOpening')
   const result=p.dashboardEntry(locked),{battle:s,announcement:plan}=result
   assert.deepEqual(p.dashboardEntry(p.readSave(db)),result)
   assert.deepEqual(s.heroes.team.map(t=>t.id),team)
   assert.ok(s.heroes.team.every(t=>t.hp===t.max))
   assert.equal(s.heroes.boss,[135,150,155][i])
   assert.equal(s.heroes.energy,5)
   assert.equal(s.heroes.charge,0)
   assert.equal(s.heroes.ward,4)
   assert.deepEqual(s.opening.crystals,{filter:8,dax:8})
   assert.equal(s.heroes.hand.length,5)
   assert.equal(new Set([...s.heroes.hand,...s.heroes.pile]).size,9)
   assert.equal(plan.force,[17,20,21][i])
   assert.deepEqual(plan.playerTargets,['boss','filter','dax'])
   if(changes.ember)assert.equal(s.deck.find(c=>c.key==='C').tier,'II')
   if(i===1){
    const seed=fightSeed(47,4),hp=initialHealth(p.kitchenState(room).roster.slice(3))
    const base=initial({hp,seed},4,team,s.deck.map(({id,tier})=>({id,tier})))
    assert.deepEqual(s.opening,base.opening)
    assert.deepEqual(s.heroes,base.heroes)
    assert.equal(s.rng,base.rng)
    checkDay(base,seed,plan)
   }
   count++
  }
 }
 assert.equal(count,140)
})
test('variant, target change and normal announcement against the simulator for 512 seeds',()=>{
 const {room,db}=setup(1)
 const {battle}=p.dashboardEntry(p.confirmDashboard(db,room))
 const types=new Set()
 for(let n=1;n<=512;n++){
  const seed=fightSeed(n,4)
  const base=initial({hp:initialHealth(),seed},4,starters,battle.deck.map(({id,tier})=>({id,tier})))
  const out=dashboardFirst(base,contracts[1],seed)
  checkDay(base,seed,out.announcement)
  types.add(out.announcement.name+'-'+out.battle.tactics.redirected)
 }
 assert.equal(types.size,4)
})
test('only a saved departure locks the deal, old kitchen callbacks cannot change the party or difficulty',()=>{
 let {room,db}=setup(0)
 const old=room
 room=p.commitKitchen(db,room,['contract',contracts[2]])
 assert.equal(p.confirmDashboard(db,old),null)
 db.fail.add(p.checkpoint)
 assert.equal(p.confirmDashboard(db,room),null)
 assert.deepEqual(p.readSave(db),room)
 db.fail.clear()
 db.fail.add(p.checkpoint+':backup')
 const locked=p.confirmDashboard(db,room)
 assert.equal(p.confirmDashboard(db,room),null)
 assert.equal(p.writeSave(db,room),false)
 assert.equal(p.kitchenState(locked),null)
 assert.equal(p.commitKitchen(db,locked,['contract',contracts[0]]),null)
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),locked)
 assert.equal(locked.lowest,contracts[0])
 assert.equal(locked.difficulty,contracts[2])
 const {battle}=p.dashboardEntry(locked)
 assert.equal(battle.heroes.boss,155)
 assert.throws(()=>intent(battle.opening))
})
