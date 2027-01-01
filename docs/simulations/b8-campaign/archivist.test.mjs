import test from 'node:test'
import assert from 'node:assert/strict'
import {initial} from './length.mjs'
import {cards} from '../b2-cards.mjs'
import {initialHealth} from '../b5/recovery.mjs'
import {archivist,limits,select} from './archivist.mjs'
const slots=cards.filter(c=>c.kind==='base').map(c=>({id:c.id,tier:'I'}))
function setup(turn=2,hp=110){
 const s=initial({hp:initialHealth(),seed:47},'Archivist',['aegis','ember','chronos'],slots)
 s.opening.before=s.heroes.boss=s.opening.boss=hp
 s.opening.turn=s.heroes.turn=turn
 s.heroes.hand=['a','u','g','v','w']
 s.heroes.pile=s.deck.map(c=>c.key).filter(k=>!s.heroes.hand.includes(k))
 return s
}
test('threshold and seal cadence',()=>{
 assert.deepEqual(limits({boss:81}),{phase:1,damage:8,shield:5,team:2})
 assert.deepEqual(limits({boss:80}),{phase:2,damage:10,shield:7,team:2})
 assert.equal(select(setup(3,81),1),null)
 assert.ok(select(setup(3,80),1))
})
test('proof is playable, no repeat or ultimate lock',()=>{
 for(let seed=1;seed<=50;seed++){
  const m=archivist(seed),base=setup(2,seed%2?80:110)
  base.heroes.charge=6
  const {seal,proof}=select(base,seed)
  let s=m.start(base)
  assert.ok(m.moves(s).some(([k])=>k.startsWith('!')))
  assert.ok(s.heroes.hand.includes(seal.key))
  assert.throws(()=>m.step(s,[seal.key]),/Zapečatená/)
  assert.notEqual(select(base,seed,seal.key)?.seal.key,seal.key)
  for(const move of proof){
   assert.ok(m.moves(s).some(x=>JSON.stringify(x)===JSON.stringify(move)))
   s=m.step(s,move).state
  }
  assert.equal(s.broken,1)
  assert.equal(s.seal,null)
 }
})
test('sole card, sole hero, impossible seal',()=>{
 const s=setup()
 s.heroes.hand=['a']
 assert.equal(select(s,1),null)
 s.heroes.hand=s.deck.filter(c=>c.owner==='ember').map(c=>c.key)
 s.heroes.team[0].hp=s.heroes.team[2].hp=0
 for(let i=1;i<=30;i++)assert.notEqual(select(s,i)?.seal.kind,'team')
 s.heroes.energy=0
 assert.equal(select(s,1),null)
})
test('expired seal, intact deck',()=>{
 const m=archivist(2),s=m.start(setup())
 const n=m.step(s,['end']).state
 assert.equal(n.seal,null)
 assert.equal(n.broken,0)
 assert.equal(new Set([...n.heroes.hand,...n.heroes.pile,...n.discard]).size,9)
})
test('only third seal grants a free turn and sixth card',()=>{
 for(const prior of [1,2,3]){
  const m=archivist(2),base=setup(2,80)
  let s=m.start(base,prior)
  for(const move of select(base,2).proof)s=m.step(s,move).state
  const n=m.step(s,['end']).state
  assert.equal(n.rest,prior===2)
  assert.equal(n.heroes.hand.length,prior===2?6:5)
  if(n.rest)assert.equal(n.seal,null)
  assert.equal(m.step(n,['end']).state.rest,false)
 }
})

test('D3 harder seals retain a visible solution in both phases',()=>{
 assert.deepEqual(limits({boss:81},true),{phase:1,damage:12,shield:8,team:2})
 assert.deepEqual(limits({boss:80},true),{phase:2,damage:16,shield:11,team:3})
 for(let seed=1;seed<=50;seed++){
  const m=archivist(seed,true,true),base=setup(2,seed%2?80:110)
  const {seal,proof}=select(base,seed,null,true)
  let s=m.start(base)
  assert.equal(s.seal.need,limits(base.heroes,true)[seal.kind])
  for(const move of proof)s=m.step(s,move).state
  assert.equal(s.broken,1)
  assert.equal(s.seal,null)
 }
})
