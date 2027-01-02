import test from 'node:test'
import assert from 'node:assert/strict'
import {position} from './position6.mjs'
test('BD60 · one shield point reverses pressure, cap cannot increase',()=>{
 for(const delta of [0,1]){
  const {s,rules,settle}=position(6,'')
  s.opening.discussionBonus=3
  const {target:[i],force}=rules.intent(s)
  s.heroes.team[i].shield=force-delta
  const {facts,packet}=settle()
  assert.deepEqual(facts.find(f=>f.type==='objection'),{type:'objection',stopped:!delta,old:3,next:delta?6:0,missing:delta})
  assert.equal(packet.steps[0].cue,delta?'pressure':'sustained')
 }
 const cap=position(9,'')
 cap.s.opening.discussionBonus=6
 assert.equal(cap.settle().packet.steps[0].cue,undefined)
})
test('BD60 · 7b owners, reversal, no disclosure before discovery',()=>{
 for(const seq of [['r','d'],['d','r'],['r']]){
  const {s,settle}=position(3,'7b',seq)
  s.opening.spoke=[0,1]
  const {facts,packet}=settle(undefined,{discoveries:[1]})
  const x=facts.find(f=>f.type==='rollCall')
  const good=seq.join()==='r,d'
  assert.deepEqual(x.paired,good?['chronos','aegis']:[])
  assert.deepEqual(x.forces,good?[4,4,14]:[17,17,17])
  assert.equal(packet.steps[0].cue,good?'paired':'spread')
  assert.notEqual(settle(undefined,{discoveries:[]}).packet.steps[0].cue,'paired')
 }
})
test('BD60 · actual late effect of recipe 10 changes the next announced phase',()=>{
 const {s,settle}=position(2,'7a',[],84)
 s.heroes.hand=['g','p']
 s.heroes.pile=s.deck.map(c=>c.key).filter(k=>!s.heroes.hand.includes(k))
 s.heroes.team.forEach(h=>h.shield=40)
 const {a,b,facts}=settle([['g'],['p'],['end']])
 assert.ok(a.found.includes(10))
 assert.equal(b.last.result.after.boss,77)
 assert.equal(b.battle.heroes.boss,75)
 assert.equal(b.battle.opening.before,75)
 assert.deepEqual(facts.find(f=>f.type==='laterDamage'),{type:'laterDamage',amount:2,phase:2})
 assert.ok(facts.some(f=>f.type==='phase'))
})
