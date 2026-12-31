import test from 'node:test'
import assert from 'node:assert/strict'
import {corporateEntry} from './b7-corporate-fixture.mjs'
import {finalKitchen} from './b7-corporate-kitchen.mjs'
import {prepareCorporate} from './b7-corporate-entry.mjs'

const {hallucination}=corporateEntry().kitchen
const stop=finalKitchen(hallucination)
test('B7.9a1 · healing or upgrading changes the opening victim on the same lineup',()=>{
 const [heal,upgrade]=stop.compare(['aegis','nox','hex'])
 assert.deepEqual(heal.members.map(m=>m.hp),[48,27,29])
 assert.deepEqual(upgrade.members.map(m=>m.hp),[28,27,29])
 assert.deepEqual([heal.opening.hero,upgrade.opening.hero],['aegis','hex'])
 assert.deepEqual(upgrade.upgrade,{owner:'aegis',key:'A',tier:'II'})
 assert.equal(heal.members[0].restored,20)
 assert.equal(upgrade.members[0].restored,0)
})
test('B7.9a1 · fallen allies require rest, a different trio can keep wounds',()=>{
 const choices=stop.compare(['nexus','aegis','chronos'])
 assert.equal(choices.length,1)
 assert.equal(choices[0].upgrade,null)
 const [rest,paid]=stop.compare(['ember','elixir','aegis'])
 assert.deepEqual(rest.members.map(m=>m.cap),[28,34,48])
 assert.deepEqual(paid.members.map(m=>m.cap),[21,26,48])
 assert.throws(()=>stop.compare(['chronos','aegis','aegis']))
})
test('B7.9a1 · no ticket, hidden hand or reordering after repeated previews',()=>{
 const team=['hex','aegis','nox'],original=stop.compare(team)
 assert.ok(!/"(hand|ticket|pile|rng|deck|discard)"/.test(JSON.stringify(original)))
 const [a,b]=stop.compare(team)
 a.choice.kind='II'
 b.members[0].hp=99
 assert.deepEqual(stop.compare(team),original)
 assert.throws(()=>prepareCorporate(hallucination).start(team,a.choice))
})
