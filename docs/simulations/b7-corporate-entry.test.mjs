import test from 'node:test'
import assert from 'node:assert/strict'
import {corporateEntry} from './b7-corporate-fixture.mjs'
import {hallucinationLog,finish} from './b7-hallucination-log.mjs'
import {startCorporate,prepareCorporate} from './b7-corporate-entry.mjs'

const source=corporateEntry(),{hallucination,team}=source.kitchen
const stop=prepareCorporate(hallucination),heal={kind:'heal'},upgrade={kind:'II',cardId:'aegis-sklad'}

test('B7.9a · same seed and slots, two different targets after a rest or upgrade',()=>{
 const rested=startCorporate(source),paid=startCorporate(corporateEntry(team,upgrade))
 for(const s of [rested,paid]){
  assert.deepEqual(s.first.heroes.hand,['A','Oracle-2','Volt-1','Volt-0','Volt-2'])
  assert.deepEqual(s.first.heroes.pile,['v','d','Oracle-1','Oracle-0'])
  assert.equal(s.ticket.boss,10)
  assert.deepEqual([s.announcement.name,s.announcement.force],['Ľudská chyba',18])
  assert.equal(s.announcement.kpi,0)
  assert.equal(s.first.opening.finalTurn,null)
 }
 assert.deepEqual([rested.announcement.target,paid.announcement.target],[[0],[1]])
 assert.deepEqual([rested.first.heroes.team[0].hp,paid.first.heroes.team[0].hp],[48,28])
 assert.deepEqual([rested.deck[2].tier,paid.deck[2].tier],['I','II'])
 assert.equal(paid.attempt.economy.wins[2].kitchen.choice.kind,'heal')
})

test('B7.9a · wound persists through upgrade, fallen allies need rest, calls are isolated',()=>{
 const injured=['ember','elixir','aegis']
 const paid=stop.start(injured,upgrade)
 assert.deepEqual(paid.first.heroes.team.map(t=>[t.hp,t.max]),[[14,21],[17,26],[28,48]])
 assert.deepEqual(paid.plan,stop.preview(injured,upgrade))
 assert.throws(()=>stop.start(['chronos','nexus','aegis'],upgrade))
 const restored=stop.start(['chronos','nexus','aegis'],heal)
 assert.deepEqual(restored.first.heroes.team.map(t=>t.hp),[32,32,48])
 paid.first.opening.life.push(2)
 paid.announcement.target.pop()
 paid.first.heroes.hand.pop()
 assert.deepEqual(stop.start(injured,upgrade),startCorporate(corporateEntry(injured,upgrade)))
})

test('B7.9a · first-kitchen record, forged deal and missing ninth victory are rejected',()=>{
 for(const patch of [{rules:'B7.2g/first-kitchen/model/1'},{hallucination:hallucinationLog()},{hallucination:finish(hallucinationLog(),'draw')},
  {choice:null},{team:['aegis','nox','nox']},{ticket:{}},{seed:47}]){
  assert.throws(()=>startCorporate({...source,kitchen:{...source.kitchen,...patch}}))
 }
 assert.throws(()=>startCorporate({...source,opening:{}}))
})
