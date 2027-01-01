import test from 'node:test'
import assert from 'node:assert/strict'
import {illusion} from './illusion.mjs'
import {cards} from '../b2-cards.mjs'
import {initialHealth} from '../b5/recovery.mjs'
import {initial} from './length.mjs'
const slots=cards.filter(c=>c.kind==='base').map(c=>({id:c.id,tier:'I'}))
const m=illusion(7)
function setup(hp=176,turn=1){
 const s=m.start(initial({hp:initialHealth(),seed:2},9,['aegis','ember','chronos'],slots))
 s.heroes.boss=s.opening.boss=s.opening.before=hp
 s.heroes.turn=s.opening.turn=turn
 return s
}
const step=(s,...move)=>m.step(s,move).state
const solve=s=>step(s,...m.special(s)[0])
test('only cards, all four clue types, immutable team and hand',()=>{
 const clues=new Set()
 for(const hp of [89,88])for(const turn of [1,4,7,10,13,16,19]){
  const s=setup(hp,turn),before=structuredClone(s.heroes)
  for(let seed=1;seed<=25;seed++){
   const p=illusion(seed).puzzle(s)
   assert.equal(p.copies,hp===89?1:2)
   assert.equal(p.items.filter(x=>x.error).length,p.copies)
   for(const item of p.items){
    assert.equal(item.kind,'card')
    assert.ok(s.heroes.hand.includes(item.id))
    if(item.error)clues.add(item.error)
   }
  }
  assert.deepEqual(solve(s).heroes.team,before.team)
  assert.deepEqual(solve(s).heroes.hand,before.hand)
 }
 assert.deepEqual(clues,new Set(['symbol','portrait','clock','shadow']))
})
test('real hand intact on false guess, partial and perfect recognition differ',()=>{
 const s=setup(88,4),p=m.puzzle(s)
 const miss=step(s,'mirror',[p.items.findIndex(c=>!c.error)])
 assert.deepEqual(miss.heroes.hand,s.heroes.hand)
 assert.equal(m.intent(miss).force,29)
 const partial=step(s,'mirror',[p.items.findIndex(c=>c.error)])
 assert.equal(partial.points,1)
 assert.equal(m.intent(partial).force,24)
 assert.equal(m.intent(solve(s)).force,16)
})
test('third point awards 15 HP damage and one energy, carries surplus and expires',()=>{
 const s=setup(88,4)
 s.points=2
 const n=solve(s)
 assert.equal(n.heroes.boss,73)
 assert.equal(n.heroes.energy,6)
 assert.equal(n.points,1)
 assert.equal(n.bursts,1)
 assert.equal(s.heroes.boss,88)
 n.heroes.hand=['a'];n.heroes.pile=n.deck.map(c=>c.key).filter(k=>k!=='a')
 const next=step(step(n,'a'),'end')
 assert.deepEqual(next.opening.learned,[])
 assert.equal(next.skip,5)
 assert.equal(next.heroes.energy,4)
})
test('secret point only once in late phase and instant lethal reward',()=>{
 for(const [hp,prior,points] of [[89,false,1],[88,false,3],[88,true,2]]){
  const n=solve(setup(hp))
  n.secret=prior
  n.heroes.hand=['g','p','a']
  n.heroes.pile=n.deck.map(c=>c.key).filter(k=>!n.heroes.hand.includes(k))
  const end=step(step(step(n,'g'),'p'),'a')
  assert.equal(3*end.bursts+end.points,points)
 }
 const s=setup(15,4);s.points=1
 const win=solve(s)
 assert.equal(win.outcome,'win')
 assert.equal(win.heroes.boss,0)
})
