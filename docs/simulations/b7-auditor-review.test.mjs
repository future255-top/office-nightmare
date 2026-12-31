import test from 'node:test'
import assert from 'node:assert/strict'
import {auditorEntry} from './b7-auditor-fixture.mjs'
import {prepareAuditor} from './b7-auditor-entry.mjs'

const {team,meeting,reward}=auditorEntry()
const stop=prepareAuditor(meeting)
test('B7.7a1 · team review distinguishes a winner from a new rescue and a reserve',()=>{
 const view=stop.review(team)
 assert.deepEqual(view.members.map(h=>[h.id,h.hp,h.status]),[
  ['aegis',30,'eligible'],['nox',27,'rescued'],['chronos',32,'substitute']])
 assert.deepEqual(view.members[0].options,stop.rewards(team))
 assert.deepEqual([view.required,view.reason],[true,null])
 assert.equal(view.members[1].options.length+view.members[2].options.length,0)
 const other=stop.review(['nox','elixir','nexus'])
 assert.deepEqual([other.required,other.reason],[false,'no-returning-winner'])
 assert.throws(()=>stop.review(['aegis','volt','nox']))
})
test('B7.7a1 · inspecting or editing a review cannot buy a card or reveal the next hand',()=>{
 const before=stop.start(team,reward),v=stop.review(team)
 assert.deepEqual(Object.keys(v).sort(),['members','reason','required'])
 v.members[0].options[0].key='fake'
 v.members[0].equipped[0].tier='III'
 v.members[0].hp=48
 assert.deepEqual(stop.start(team,reward),before)
 assert.throws(()=>stop.start(team,v.members[0].options[0]))
 assert.equal(stop.review(team).members[0].hp,30)
})
