import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cards,byId,BASE_CARD_COUNT,ADDITIONAL_CARD_COUNT,cardsForHero,validate} from './b2-cards.mjs'
import {info,order} from '../../v2/campaign/catalog.mjs'
import {context,goal,names} from '../../v2/live/combat.mjs'
import {tradable} from './k15-rules.mjs'

test('B2.1 contains 30 base and 10 additional cards for ten heroes',()=>{
 assert.equal(validate(),true)
 assert.equal(cards.length,40)
 assert.equal(cards.filter(c=>c.kind==='base').length,BASE_CARD_COUNT)
 assert.equal(cards.filter(c=>c.kind==='additional').length,ADDITIONAL_CARD_COUNT)
 assert.equal(new Set(cards.map(c=>c.id)).size,40)
 assert.deepEqual([...new Set(cards.map(c=>c.heroId))].sort(),['aegis','aurora','chronos','elixir','ember','hex','nexus','nox','oracle','volt'])
 for(const hero of new Set(cards.map(c=>c.heroId))){
  assert.equal(cardsForHero(hero).length,4)
  assert.equal(cardsForHero(hero).filter(c=>c.kind==='base').length,3)
  assert.equal(cardsForHero(hero).filter(c=>c.kind==='additional').length,1)
 }
})

test('B2.1 records cost, target, effect, duration, replacement and I/II/III tiers',()=>{
 for(const c of cards){
  assert(c.name&&c.effect&&c.duration)
  assert([1,2,3].includes(c.cost))
  assert(['boss','team','ally','none'].includes(c.target))
  assert.deepEqual(Object.keys(c.tiers),['I','II','III'])
  assert(c.tiers.I.value>0&&c.tiers.II.value>0&&c.tiers.III.value>0)
  assert.equal(c.replacement.preservesDeckSize,true)
  assert.equal(c.replacement.allowed,c.kind==='additional')
 }
})

test('B2.3 matches all 40 effective campaign cards by key, including both profile descriptions',()=>{
 const seen=new Set()
 for(const name of order){
  const profile=info(name)
  for(const entry of profile.deck){
   const c=cards.find(card=>card.key===entry.key)
   assert(c,entry.key)
   assert(!seen.has(c.id),c.id)
   seen.add(c.id)
   assert.equal(c.heroId,name.toLowerCase())
   if(profile.action)assert.equal(c.id,entry.id)
   else assert.equal(c.target,{'Boss':'boss','Spojenec':'ally','Celý tím':'team','Tím':'none'}[entry.who])
   assert.equal(c.kind,entry.starter?'base':'additional')
   assert.equal(c.name,entry.name,c.id)
   assert.equal(c.cost,entry.cost,c.id)
   assert.deepEqual([c.tiers.I.value,c.tiers.II.value],[entry.value,entry.upgraded],c.id)
   assert.deepEqual([c.tiers.I.text,c.tiers.II.text],[entry.desc,entry.improved],c.id)
   assert.equal(c.status,profile.action?'live-baseline':'provisional')
  }
 }
 assert.equal(seen.size,40)
 assert.equal(byId.size,40)
})

test('B2.3 checks owner, cost and actual input target in every legal v21 slot, including swaps',()=>{
 const seen=new Set()
 for(const team of [0,1,2,3]){
  const {a}=context({team})
  for(const slot of a.deck){
   for(const engine of tradable(slot)?[a,context({team,prize:'*'+slot}).a]:[a]){
    const key=engine.active(slot)
    const c=cards.find(card=>card.key===key)
    assert(c,key)
    assert.equal(c.heroId,names[engine.slots[engine.owner(slot)]].toLowerCase())
    assert.equal(c.kind,key===slot?'base':'additional')
    assert.equal(c.target,goal(engine,slot),key)
    assert.equal(c.cost,engine.cost(slot),key)
    seen.add(c.id)
   }
  }
 }
 assert.equal(seen.size,16)
})

test('B2.1 keeps reserve card tiers provisional and replacement-only additions explicit',()=>{
 const reserves=cards.filter(c=>c.status==='provisional')
 assert.equal(reserves.length,24)
 assert(reserves.every(c=>c.source==='v2/campaign/catalog.mjs'))
 assert.equal(cards.filter(c=>c.kind==='additional'&&c.replacement.allowed).length,10)
})
