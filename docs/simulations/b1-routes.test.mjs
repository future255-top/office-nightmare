import assert from 'node:assert/strict'
import {test} from 'node:test'
import {FIRST_RESCUES,firstRoutes,routeFor,unlockedFor,validParties,validateRoutes} from './b1-routes.mjs'
import {rescuable} from '../../v2/campaign/catalog.mjs'

test('B2.3 requires each campaign rescue exactly once, even before unlocking the last hero',()=>{
 assert.deepEqual(FIRST_RESCUES,rescuable.map(name=>name.toLowerCase()))
 for(const route of firstRoutes){
  const duplicate=[...route.slice(0,6),route[0]]
  const sparse=[...route]
  delete sparse[6]
  for(const invalid of [duplicate,sparse,[...route.slice(0,6),'aegis']]){
   assert.throws(()=>unlockedFor(invalid,1),/Neplatná trasa/)
   assert.throws(()=>validParties(invalid,7),/Neplatná trasa/)
  }
 }
})

test('B1.2 enumerates all seven first-rescue routes',()=>{
 assert.equal(validateRoutes(),true)
 assert.equal(firstRoutes.length,7)
 for(const first of FIRST_RESCUES){
  const route=routeFor(first)
  assert.equal(route[0],first)
  assert.deepEqual([...route].sort(),[...FIRST_RESCUES].sort())
 }
})

test('B1.2 keeps route-specific roster growth at 3 → 4 → 10',()=>{
 for(const route of firstRoutes){
  assert.deepEqual(unlockedFor(route,0).map(hero=>hero.id),['chronos','aegis','ember'])
  assert.deepEqual(unlockedFor(route,1).map(hero=>hero.id),['chronos','aegis','ember',route[0]])
  assert.equal(unlockedFor(route,7).length,10)
  for(let count=1;count<=7;count++)assert.equal(unlockedFor(route,count).at(-1).id,route[count-1])
 }
})

test('B1.2 exposes only unique three-hero parties with positive health',()=>{
 for(const route of firstRoutes){
  for(let count=0;count<=7;count++){
   const unlocked=unlockedFor(route,count)
   const parties=validParties(route,count)
   assert.equal(parties.length,unlocked.length*(unlocked.length-1)*(unlocked.length-2)/6)
   for(const party of parties){
    assert.equal(new Set(party.map(hero=>hero.id)).size,3)
    assert(party.every(hero=>hero.maxHp>0))
   }
  }
 }
})
