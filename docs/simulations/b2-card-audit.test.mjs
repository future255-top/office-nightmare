import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cards} from './b2-cards.mjs'
import {audit,cardRecord,cardText,viewModels} from './b2-card-audit.mjs'

test('B2.2 finds no incomplete, exact duplicate or empty card choice',()=>{
 assert.equal(audit.total,40)
 assert.deepEqual(audit.incomplete,[])
 assert.deepEqual(audit.nonProgressing,[])
 for(const tier of ['I','II','III'])assert.deepEqual(audit.duplicates[tier],[])
 assert.equal(audit.ok,true)
})

test('B2.2 derives simulation, preview, reward and archive from one record',()=>{
 for(const card of cards)for(const tier of ['I','II','III']){
  const record=cardRecord(card.id,tier), views=viewModels(card.id,tier)
  assert.equal(record.value,card.tiers[tier].value)
  assert.equal(record.description,card.tiers[tier].text)
  assert.equal(views.simulation.description,views.preview.effect)
  assert.equal(views.simulation.description,views.archive.description)
  assert.equal(views.simulation.cost,views.reward.cost)
  assert.equal(views.simulation.targetLabel,views.preview.target)
  assert.equal(views.simulation.replacement,views.reward.replacement)
  assert.equal(views.preview.text,cardText(card.id,tier))
 }
})

test('B2.2 keeps replacement and tier changes visible in all consumer views',()=>{
 for(const card of cards){
  const one=viewModels(card.id,'I'),three=viewModels(card.id,'III')
  assert.equal(one.reward.replacement.allowed,card.kind==='additional')
  assert.notEqual(one.preview.text,three.preview.text)
  assert.equal(one.preview.cost,three.preview.cost)
  assert.equal(one.archive.id,three.archive.id)
 }
})
