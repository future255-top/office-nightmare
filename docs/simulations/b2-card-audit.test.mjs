import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cards} from './b2-cards.mjs'
import {audit,auditCards,cardRecord,cardText,viewModels} from './b2-card-audit.mjs'

test('B2.3 catches a missing tier, a duplicate, and either empty upgrade on its own',()=>{
 const sample=structuredClone(cards)
 const [missing,copy,first,second,original]=sample
 delete missing.tiers.I
 Object.assign(copy,{...original,id:copy.id})
 first.tiers.II=first.tiers.I
 second.tiers.III=second.tiers.II
 const result=auditCards(sample)
 assert.equal(result.ok,false)
 assert.deepEqual(result.incomplete,[missing.id])
 assert.deepEqual(result.nonProgressing,[first.id,second.id])
 for(const tier of ['I','II','III'])assert.deepEqual(result.duplicates[tier],[[copy.id,original.id]])
})

test('B2.2 finds no incomplete, exact duplicate or empty card choice',()=>{
 assert.equal(audit.total,40)
 assert.deepEqual(audit.incomplete,[])
 assert.deepEqual(audit.nonProgressing,[])
 for(const tier of ['I','II','III'])assert.deepEqual(audit.duplicates[tier],[])
 assert.equal(audit.ok,true)
})

test('B2.3 derives all six outputs from one record and keeps every III provisional',()=>{
 for(const card of cards)for(const tier of ['I','II','III']){
  const record=cardRecord(card.id,tier), views=viewModels(card.id,tier)
  const expected=tier==='III'?'provisional':card.status
  assert.equal(record.status,expected)
  assert.equal(record.source,card.tiers[tier].source)
  assert.deepEqual(views.simulation,record)
  for(const view of [views.profile,views.rescue,views.archive,views.preview,views.reward]){
   assert.equal(view.status,expected)
   assert.equal(view.target,record.targetLabel)
   assert.equal(view.description,record.description)
   assert.equal(view.text,cardText(card.id,tier))
   assert(!view.text.includes('undefined'))
   assert(view.text.includes(record.cost===1?'1 energia':record.cost+' energie'))
   assert(Object.isFrozen(view))
  }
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

test('B2.3 rejects unknown cards and prototype properties as levels',()=>{
 assert.throws(()=>cardRecord('missing'),/Neznáma karta/)
 for(const tier of ['IV','constructor','toString','__proto__'])assert.throws(()=>cardRecord(cards[0].id,tier),/Neznáma karta/)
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
