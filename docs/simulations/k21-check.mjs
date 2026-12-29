import assert from 'node:assert/strict'
import {cards,setup,preview} from './k21-cards.mjs'
import {recover,entry} from './k16-match.mjs'
import {CARDS} from '../../v2/src/game/catalog.js'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'

assert.equal(createHash('sha256').update(readFileSync(process.argv[2]||'../visuals/chronos-k21.webp')).digest('hex'),'7d35741a8098d709f695a2a2e38a0e3b3f52ab02a29a21222a4748e8a2fdaaa7')
assert.equal(cards.length,4)
for(const field of ['id','tile','key','artId','animation'])assert.equal(new Set(cards.map(c=>c[field])).size,4)
for(const c of cards){
 const base=CARDS.find(k=>k.id===c.id)
 for(const prop of ['id','name','heroId','cost','target','starter','artId'])assert.equal(c[prop],base[prop])
}
assert.deepEqual(recover([27,0,28],'half'),[38,16,28,34])
assert.deepEqual(entry([27,0,28],'half',1),[34,16,28])
assert.throws(()=>setup({power:6}))
assert.throws(()=>setup({rankII:true}))
assert.throws(()=>setup({team:2,prize:'*r'}))
const state=(a,hand)=>{
 const s=a.begin(1,7)
 assert.deepEqual([s.hand.length,s.boss,s.e,s.charge],[5,136,4,0])
 s.hand=[...hand]
 s.pile=a.deck.filter(k=>!hand.includes(k))
 return s
}
let cases=0
for(const team of [0,1,3])for(const c of cards)for(const ii of [false,true]){
 for(const k of c.starter?[c.key]:['a','r','u']){
  const a=setup({team,prize:c.starter?(ii?'+'+k:''):'*'+k,rankII:ii&&!c.starter})
  assert.equal(a.cost(k),c.cost)
  assert.equal(a.active(k),c.key)
  for(const shield of [0,4,8,11,30])for(const last of [true,false]){
   let s=state(a,k)
   s.e=last?c.cost:4;s.ward=shield;s.t=2;s.signer=0
   const before=structuredClone(s)
   const p=preview(a,s,k)
   assert.deepEqual(s,before)
   const n=ii?c.upgraded:c.value
   const total=(c.key==='B'?2*n:c.key==='r'?0:n)+Number(last)
   assert.deepEqual([p.id,p.cost,p.damage,p.absorbed,p.cards,p.passive,p.charge,p.signer],
    [c.id,c.cost,Math.max(0,total-shield),Math.min(total,shield),c.key==='r'?n:0,last,c.cost,a.slots.indexOf(1)])
   a.cast(s,k)
   assert.deepEqual([s.boss,s.ward,s.e,s.charge],[136-p.damage,shield-p.absorbed,before.e-c.cost,c.cost])
   assert.equal(new Set([...s.hand,...s.pile,...s.discard]).size,9)
   assert(!s.hand.includes(k));cases++
  }
 }
}
{
 const a=setup(),s=state(a,'hu'),t=structuredClone(s)
 a.cast(s,'h')
 const p=preview(a,s,'u')
 assert.deepEqual([p.damage,p.ignite,p.passive],[20,2,true])
 a.cast(s,'u');a.end(s)
 a.cast(t,'u');a.cast(t,'h');a.end(t)
 assert.deepEqual([s.boss,t.boss,s.burn,t.burn],[116,121,0,1])
}
{
 const a=setup({prize:'+u'}),s=state(a,'u')
 s.ward=20;s.burn=4;s.fire=[4,5,4,4]
 const p=preview(a,s,'u')
 assert.deepEqual([p.damage,p.absorbed,p.ignite],[18,12,4])
 a.cast(s,'u');a.end(s)
 assert.deepEqual([s.boss,s.ward,s.burn],[118,8,0])
}
{
 const a=setup({prize:'+r'})
 for(const hand of ['rvadg','rvadgh','rvadghp']){
  const s=state(a,hand)
  s.discard=s.pile;s.pile=[]
  assert.equal(preview(a,s,'r').cards,8-hand.length)
  a.cast(s,'r')
  assert.equal(s.hand.length,7)
  assert(!s.hand.includes('r'))
  assert.equal(s.discard.at(-1),'r')
 }
 const s=state(a,'rau')
 s.life=[0,24,0];s.pile=[];s.discard=[]
 assert.equal(preview(a,s,'r').cards,0)
 a.cast(s,'r');assert.equal(s.e,3);assert.throws(()=>a.cast(s,'r'))
}
{
 const a=setup(),s=state(a,'dp')
 s.charge=4
 a.cast(s,'d');a.cast(s,'p')
 assert.equal(a.allies(s),2)
 a.cast(s,'!1')
 assert.equal(s.boss,136-9-22)
 assert.equal(s.plus,false)
}
console.log('PASS',cases,'base/II predictions and casts, IDs, draw ceiling, fire order, shields, last energy, recovery and ultimate')
