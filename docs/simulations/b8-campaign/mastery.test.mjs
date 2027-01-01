import test from 'node:test'
import assert from 'node:assert/strict'
import {cards} from '../b2-cards.mjs'
import {initialBook,victory,options,upgrade,selected,pathsFor} from './mastery.mjs'
const team=['chronos','aegis','ember']
const id='chrono-rez'
test('all 40 cards have two distinct paths without altering the B2 text',()=>{
 const choices=cards.flatMap(c=>Object.values(pathsFor(c.id)))
 assert.equal(new Set(choices).size,80)
 assert.equal(new Set(choices.map(c=>c.split('**')[1])).size,80)
 assert.equal(selected(initialBook(),id),cards.find(c=>c.id===id).tiers.I.text)
})
test('repeat and skipped choice cannot duplicate rewards',()=>{
 const b=victory(initialBook(),1,team)
 assert.throws(()=>victory(b,2,team))
 const next=upgrade(b,{id,tier:'II'})
 assert.throws(()=>upgrade(next,{id,tier:'II'}))
 assert.throws(()=>victory(next,1,team))
 assert.throws(()=>upgrade(b,{id:'chrono-uzavierka',tier:'II'}))
 assert.throws(()=>upgrade(b,{id:cards.find(c=>c.heroId==='volt').id,tier:'II'}))
 assert.equal(b.owned[id].tier,'I')
})
test('two wins unlock all three cards at no cost and include kitchens',()=>{
 let b=upgrade(victory(initialBook(),1,team),{id,tier:'II'})
 b=victory(b,2,['chronos','ember','elixir'])
 assert.equal(Object.keys(b.owned).length,32)
 b=upgrade(b,options(b)[0])
 b=victory(b,3,['aegis','elixir','ember'])
 assert.equal(b.pending,null)
 assert.equal(Object.keys(b.owned).length,34)
 assert.equal(b.wins.ember,3)
})
test('III first available before eight, only after II and exclusive',()=>{
 let b=initialBook()
 for(let n=1;n<7;n++){
  b=victory(b,n,team)
  assert.ok(options(b).every(o=>o.tier==='II'))
  if(b.pending)b=upgrade(b,options(b)[0])
 }
 b=victory(b,7,team)
 assert.throws(()=>upgrade(b,{id,tier:'III'}))
 const a=upgrade(b,{id,tier:'III',branch:'A'})
 const other=upgrade(b,{id,tier:'III',branch:'B'})
 assert.match(selected(a,id),/Absolútna sila/)
 assert.match(selected(other,id),/Časová rezonancia/)
 assert.ok(options(victory(a,8,team)).every(o=>o.id!==id))
})
test('one trio can take all ten upgrades without grinding',()=>{
 let b=initialBook(),count=0
 for(let n=1;n<=15;n++){
  b=victory(b,n,team)
  if(b.pending){b=upgrade(b,options(b)[0]);count++}
 }
 assert.equal(count,10)
 assert.equal(Object.keys(b.owned).length,33)
})
function through(stage){
 let b=initialBook()
 for(let n=1;n<=stage;n++){
  b=victory(b,n,team)
  if(b.pending)b=upgrade(b,options(b).find(o=>o.branch==='A')??options(b)[0])
 }
 return b
}
test('kitchen changes multiple owned III cards including reserves without affecting rewards',()=>{
 const b=through(8)
 const changes=Object.keys(b.owned).filter(k=>b.owned[k].tier==='III').map(id=>({id,branch:'B'}))
 assert.equal(changes.length,2)
 const others=['elixir','oracle','volt']
 const next=victory(b,9,others,changes)
 const plain=victory(b,9,others)
 for(const {id} of changes){
  assert.equal(selected(next,id),pathsFor(id).B)
  assert.equal(selected(b,id),pathsFor(id).A)
  plain.owned[id].branch='B'
 }
 assert.deepEqual(next,plain)
 assert.throws(()=>victory(next,9,others,changes))
 assert.throws(()=>victory(next,10,others,changes))
 assert.equal(victory(through(11),12,team,changes).owned[id].branch,'B')
})
test('no change at ordinary rewards, before mastery or after the finale',()=>{
 for(const n of [3,6,8,10,11,13,14,15])
  assert.throws(()=>victory(through(n-1),n,team,[{id,branch:'B'}]))
 const b=through(8)
 const valid={id,branch:'B'}
 for(const invalid of [valid,{id,branch:'C'},{id:'missing',branch:'A'},{id:'chrono-prepocet',branch:'A'}])
  assert.throws(()=>victory(b,9,team,[valid,invalid]))
 assert.equal(b.owned[id].branch,'A')
})
