import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cards,byId,BASE_CARD_COUNT,ADDITIONAL_CARD_COUNT,cardsForHero,validate} from './b2-cards.mjs'
import {cards as chronos} from './k21-cards.mjs'
import {cards as aegis} from './k22-cards.mjs'
import {cards as ember} from './k23-cards.mjs'
import {cards as elixir} from './k24-cards.mjs'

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

test('B2.1 preserves the sixteen live I/II card identities and values',()=>{
 const live=[...chronos,...aegis,...ember,...elixir]
 for(const old of live){
  const c=[...cards].find(v=>v.heroId===old.heroId&&v.name===old.name)
  assert(c,old.id)
  assert.equal(c.cost,old.cost)
  assert.equal(c.tiers.I.value,old.value)
  assert.equal(c.tiers.II.value,old.upgraded)
  assert.equal(c.status,'live-baseline')
 }
 assert.equal(byId.size,40)
})

test('B2.1 keeps reserve card tiers provisional and replacement-only additions explicit',()=>{
 const reserves=cards.filter(c=>c.status==='provisional')
 assert.equal(reserves.length,24)
 assert(reserves.every(c=>c.source==='B2.1 pracovný návrh'))
 assert.equal(cards.filter(c=>c.kind==='additional'&&c.replacement.allowed).length,10)
})
