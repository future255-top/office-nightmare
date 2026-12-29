import assert from 'node:assert/strict'
import {match, recover, entry, keeperSeed} from './k16-match.mjs'
import {training, parties, tradable} from './k15-rules.mjs'
import {fight} from './k16-run.mjs'

const old=[27,0,25]
assert.deepEqual(recover(old,'half'),[38,16,27,34])
assert.deepEqual(recover(old,'full'),[48,32,28,34])
assert.deepEqual(recover(old,'four'),[31,4,28,34])
assert.deepEqual(old,[27,0,25])
assert.deepEqual(entry(old,'half',1),[34,16,27])
assert.deepEqual(entry(old,'half',2),[38,34,27])
assert.deepEqual(entry(old,'half',3),[38,16,34])
assert.throws(()=>match({handSize:7}))
assert.throws(()=>match({area:3}))
assert.throws(()=>match({team:2}))
assert.throws(()=>match({previous:[48,32,29]}))
assert.throws(()=>match({restore:'invalid'}))
assert.throws(()=>training({drawCost:0}))
const previous=[48,32,28]
const opener=training().begin(0,7)
for(const handSize of [4,5,6]){
 const {a,s}=match({handSize,seed:7})
 assert.deepEqual(s.hand,[...opener.hand,...opener.pile].slice(0,handSize))
 assert.deepEqual([s.e,s.boss,s.charge],[4,80,0])
 assert.deepEqual(a.intent(s).target,[0])
 const other=structuredClone(s)
 a.cast(s,'h');a.cast(s,'u')
 a.cast(other,'u');a.cast(other,'h')
 a.end(s);a.end(other)
 assert.deepEqual([s.boss,other.boss,s.burn,other.burn],[60,65,0,1])
 for(const price of [1,2]){
  const t=training({prize:'+r',handSize,drawCost:price})
  let j=0,z
  do{z=t.begin(1,keeperSeed(++j))}while(!z.hand.includes('r')&&j<100)
  t.cast(z,'r')
  assert.deepEqual([z.hand.length,z.e,z.charge],[Math.min(7,handSize+2),4-price,price])
  assert.deepEqual([...z.hand,...z.pile,...z.discard].sort(),t.deck.slice().sort())
 }
}
for(const area of [0,1,2])for(const extra of [0,3]){
 const {a,s}=match({previous,area})
 assert.equal(a.intent(s).force,15)
 s.boss=extra?56:57
 a.end(s)
 const one=a.intent(s)
 assert.equal(one.force,9+extra)
 assert.equal(one.target.length,1)
 assert.notEqual(one.target[0],s.prev)
 s.e=0
 assert.equal(a.intent(s).force,5+extra)
 assert.deepEqual(a.intent(s).target,[0,1,2])
 a.end(s);assert.equal(a.intent(s).force,9+area+extra)
 a.end(s);assert.equal(a.intent(s).force,15+extra)
}
let choices=0
for(const [team,slots] of parties.entries()){
 for(const id of training({team}).deck)for(const mode of tradable(id)?['+','*']:['+']){
  choices++
  const opts={previous:old,team,prize:mode+id,seed:7}
  const {s,a,hp}=match(opts)
  assert.deepEqual(s.life,entry(old,'half',team))
  assert.deepEqual([s.charge,s.fired,s.boss,s.hand.length],[0,0,112,4])
  assert.equal(new Set(a.deck.map(a.active)).size,9)
  assert.deepEqual(s,match(opts).s)
  assert.deepEqual(a.slots,slots)
  const r=fight(a,1,keeperSeed(opts.seed),'plan',hp)
  assert.deepEqual(r,fight(a,1,keeperSeed(opts.seed),'plan',hp))
 }
}
assert.equal(choices,66)
console.log('PASS K1.6 · HP, hand, draws, spell order, phases, Nadčas B, 66 choices')
