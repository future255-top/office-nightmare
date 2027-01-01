import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {FIRST_RESCUES,routeFor} from '../b1-routes.mjs'
import {unlockRoute,optionalPlan} from './unlocks.mjs'

const {paths,optionalPlan:plan}=JSON.parse(readFileSync(new URL('./unlocks.json',import.meta.url)))
const fights=paths.flatMap(p=>p.fights)
const sum=items=>items.reduce((a,b)=>a+b,0)

test('B8.2g · seven first choices, ten real wins each, keep failed attempts and named revisions',()=>{
 assert.deepEqual(paths.map(p=>p.first),FIRST_RESCUES)
 assert.equal(fights.length,70)
 assert.equal(sum(fights.map(f=>f.attempts)),97)
 assert.equal(sum(fights.map(f=>f.actions)),4456)
 for(const p of paths){
  assert.deepEqual(p.route,routeFor(p.first))
  assert.deepEqual(p.fights.map(f=>f.after.rescue),[...p.route,null,null,null])
  assert.deepEqual(p.fights.filter(f=>f.after.kitchen).map(f=>f.boss),[3,6,9])
  assert.deepEqual(p.fights.map(f=>f.theoretical),[1,4,10,20,35,56,84,120,120,120])
  assert.deepEqual(p.fights.map(f=>f.legal),[1,p.first==='elixir'?4:1,1,20,35,20,84,120,84,120])
  assert.ok(p.fights.every(f=>f.legal<=f.healthy&&f.healthy<=f.theoretical))
  assert.equal(p.fights.at(-1).after.kind,'finale')
  assert.equal(p.fights[7].revisions,1)
  assert.equal(p.fights[7].lineups.length,2)
  assert.deepEqual(p.heroes[p.route.at(-1)].fielded,[8,3])
  assert.equal(p.heroes[p.route.at(-1)].ultiUsed,null)
  assert.equal(p.heroes[p.first].selectable,p.first==='elixir'?2:3)
  assert.equal(p.heroes[p.first].used[0],3)
  assert.equal(Object.keys(p.powers).length,6)
  assert.ok(Object.values(p.powers).every(c=>c.used[0]===c.boss))
 }
})

test('B8.2g · the Nox branch reproduces the forced last rest and separate hand, action and trigger times',()=>{
 const path=unlockRoute('nox')
 assert.deepEqual(path,paths.find(p=>p.first==='nox'))
 assert.equal(path.fights[9].offers.onlyHeal,120)
 assert.equal(path.fights[9].offers.II,0)
 assert.equal(path.fights[2].met,null)
 assert.ok(path.fights[2].seen)
 assert.equal(path.features.burn.visible[0],1)
 assert.equal(path.features.burn.used[0],2)
 assert.equal(path.features.detonateFire.used[0],2)
 assert.equal(path.heroes.aegis.passive[0],1)
 assert.equal(path.heroes.ember.passive[0],2)
 assert.equal(path.heroes.chronos.passive[0],1)
 assert.deepEqual(path.heroes.aurora.passive,[6,1,3,0])
 assert.deepEqual(path.fights[9].met,[10,1,6,23])
})

test('B8.2g · the optional projection keeps ownership, capacity and post-finale returns separate',()=>{
 assert.deepEqual(plan,optionalPlan())
 assert.equal(plan[1].ownedBefore,1)
 assert.deepEqual(plan[1].nonempty,[0,0,0])
 assert.deepEqual(plan[2].nonempty,[2,3,3])
 assert.deepEqual(plan[9].nonempty,[9,45,129])
 assert.equal(plan[8].nextUse,10)
 assert.equal(plan[9].nextUse,null)
})
