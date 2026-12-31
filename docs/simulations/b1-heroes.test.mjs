import assert from 'node:assert/strict'
import {test} from 'node:test'
import {heroes,byId,byName,availableAt,validate} from './b1-heroes.mjs'
import {maxHP} from './k16-match.mjs'

test('B1.1 contains ten unique heroes and keeps the live four health values',()=>{
 assert.equal(validate(),true)
 assert.equal(heroes.length,10)
 assert.deepEqual(heroes.slice(0,4).map(h=>h.id),['chronos','aegis','ember','elixir'])
 assert.deepEqual(heroes.slice(0,4).map(h=>h.maxHp),maxHP)
 assert.deepEqual(heroes.map(h=>h.id),[...new Set(heroes.map(h=>h.id))])
 assert.deepEqual(heroes.map(h=>h.name),[...new Set(heroes.map(h=>h.name))])
 assert.equal(byId.get('chronos').name,'Chronos')
 assert.equal(byName.get('Nox').id,'nox')
})

test('B1.1 unlock order produces valid early and late rosters',()=>{
 assert.deepEqual(availableAt(0).map(h=>h.name),['Chronos','Aegis','Ember'])
 assert.deepEqual(availableAt(1).map(h=>h.name),['Chronos','Aegis','Ember','Elixir'])
 assert.equal(availableAt(7).length,10)
 assert.deepEqual(heroes.slice(3).map(h=>h.availability.rescue),[1,2,3,4,5,6,7])
})

test('B1.1 marks reserve health as provisional and leaves the client catalog untouched',()=>{
 assert(heroes.slice(0,4).every(h=>h.status==='live'&&h.healthSource==='k16-match.mjs'))
 assert(heroes.slice(4).every(h=>h.status==='provisional'&&h.healthSource==='B1.1 pracovný návrh'))
 assert(heroes.every(h=>h.contribution.early&&h.contribution.late))
})

