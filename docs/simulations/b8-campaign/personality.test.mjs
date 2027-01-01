import test from 'node:test'
import assert from 'node:assert/strict'
import {aidFor,prepareAid,personality} from './personality.mjs'
import {cards} from '../b2-cards.mjs'
import {campaign} from './campaign15.mjs'
import {readFileSync} from 'node:fs'

test('D never on first try, independent of next shuffle',()=>{
 const t=['a','b','c'],max={a:10,b:10,c:10},hp={a:{hp:6},b:{hp:3},c:{hp:10}}
 assert.equal(aidFor('D',0,t,hp,max),'none')
 assert.equal(aidFor('D',1,t,hp,max),'hp')
 assert.equal(aidFor('D',2,t,hp,max),'card')
 assert.equal(aidFor('D',1,['c'],hp,max),'energy')
})
test('preparation swaps one real card, synchronizes the Inbox snapshot',()=>{
 const shield=cards.find(c=>c.effect==='shield')
 const deck=[...cards.filter(x=>x.heroId==='chronos').slice(0,3),shield]
 const h={team:[{id:'chronos'},{id:shield.heroId}],hand:deck.slice(0,3).map(x=>x.key),pile:[shield.key]}
 const s={heroes:h,opening:{openingHand:[{id:'a'}]}}
 assert.equal(prepareAid(s,'card',deck),shield.key)
 assert.equal(h.hand.length,3)
 assert.deepEqual(h.hand.concat(h.pile).sort(),deck.map(x=>x.key).sort())
 assert.equal(s.opening.openingHand.at(-1).id,shield.key)
 assert.equal(s.opening.openingHand.at(-1).owner,1)
})
test('late damage opens the door and clears the old recorded target',()=>{
 const h={team:[{id:'a',hp:5},{id:'b',hp:5}],turn:4,boss:111}
 const p={name:'Prepočet rizika',phase:1}
 for(let seed=1;seed<100;seed++){
  const ai=personality(15,seed),s={heroes:h,opening:{}}
  ai.begin(s,p,false)
  if(!ai.current.id)continue
  const n={heroes:{...h,boss:95,turn:5},opening:{finalTurn:null,record:1},outcome:'active'}
  ai.settle(s,{state:n,result:{strike:p}})
  assert.equal(n.opening.finalTurn,5)
  assert.equal(n.opening.record,null)
  return
 }
 assert.fail()
})
test('second rejected prediction reduces hit from 11 to 5',()=>{
 const ai=personality(15,5),s={heroes:{team:[{hp:10},{hp:11},{hp:0}],turn:10,boss:78},opening:{}}
 const p={name:'Ľudská chyba',phase:2}
 ai.begin(s,p,true)
 assert.equal(ai.current.id,'15d')
 assert.deepEqual(ai.change(s,p).forces,[11,11,0])
 ai.current.miss=true
 assert.deepEqual(ai.change(s,p).forces,[5,5,0])
})
test('new seed 20001 successfully crosses the phase boundary',()=>{
 const a=campaign(20001,'elixir',false,'none',.75,{mode:'C2',trial:'D'})
 assert.ok(a.rows.some(r=>r.phase3))
 assert.ok(!a.rows.some(r=>r.limit))
})
test('coverage and denominators of the matched trials',()=>{
 const x=JSON.parse(readFileSync(new URL('personality.json',import.meta.url)))
 assert.equal(new Set(Object.values(x).flatMap(a=>Object.keys(a.resolved??{}))).size,35)
 for(const trial of ['C2','D','none','legacy','energy','hp','card','light','fast']){
  const a=x[trial]
  assert.equal(a.n,168)
  assert.equal(a.won+a.stages.reduce((s,r)=>s+r.stuck,0),168)
  assert.equal(a.tries,a.stages.reduce((s,r)=>s+r.tries,0))
 }
})
