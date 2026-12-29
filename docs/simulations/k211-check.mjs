import assert from 'node:assert/strict'
import {arena,living,seeds} from './k211-loan.mjs'
import {over} from './k15-rules.mjs'
const cases=['KeeperI','KeeperII']
for(const name of cases){
 const {a,begin,cast,advance,level,plans,pick}=arena(name)
 function sample(){
  const s=begin(30101)
  s.hand=['r','v','a','h','u'];s.pile=a.deck.filter(k=>!s.hand.includes(k));s.discard=[]
  return s
 }
 for(const e of [0,1,2,3,4]){
  const s=sample()
  Object.assign(s,{e,charge:5,t:2,signer:0})
  const saved=structuredClone(s)
  if(!e){assert.throws(()=>cast(s,'r'));assert.deepEqual(saved,s);continue}
  cast(s,'r')
  assert.equal(s.e,e+level);assert.equal(s.loan,1);assert.equal(s.charge,6)
  assert.equal(s.boss,136);assert(!s.plus);assert.equal(s.signer,1)
  assert.equal(s.marks,2);assert.equal(s.attended,2)
  assert.deepEqual(s.pile,saved.pile);assert.equal(s.rng,saved.rng)
  assert.deepEqual(s.hand,['v','a','h','u']);assert.deepEqual(s.discard,['r'])
  assert.throws(()=>cast(s,'r'))
  assert(a.available(s,1))
  cast(s,'!1')
  assert(!a.available(s,1));assert.equal(s.charge,0)
 }
 // Normal interest, successive loans, one-turn reset and fresh battle.
 const s=sample()
 advance(s,[['r',0]])
 assert.equal(s.e,3);assert.equal(s.loan,0);assert.equal(s.charge,1)
 assert.equal(a.intent(s).target.length,1)
 const missing=s.hand.includes('r')?null:s.discard.includes('r')?s.discard:s.pile
 if(missing){
  const pos=missing.indexOf('r');assert(pos>=0)
  missing[pos]=s.hand[0];s.hand[0]='r'
 }
 cast(s,'r');assert.equal(s.e,3+level)
 advance(s,[]);assert.equal(s.e,3);assert.equal(s.loan,0)
 advance(s,[]);assert.equal(s.e,4);assert(!s.loan)
 const t=sample();t.boss=1
 advance(t,[['r',0],['a',0]])
 assert(over(t));assert(!t.loan);assert.equal(begin(30002).e,4)
 const ko=sample();ko.life[1]=1;ko.target=[1]
 advance(ko,[['r',0]])
 assert.equal(ko.life[1],0);assert.equal(ko.e,3)
 assert(!ko.hand.includes('r'));assert.throws(()=>cast(ko,'r'))
 // Presný súčet triggers on the next Chronos action only when that action empties energy.
 const q=sample();q.e=1
 cast(q,'r');if(level===2)cast(q,'v',0)
 cast(q,'u');assert(q.plus);assert.equal(q.boss,125)
 // Blind scoring must not need the pile. Test independently of the memo.
 for(const seed of seeds.slice(0,20)){
  const src=begin(seed),saved=structuredClone(src),first=plans(src)
  assert.deepEqual(src,saved)
  const other=arena(name)
  const rotated=structuredClone(src)
  rotated.pile.reverse();rotated.rng=0
  assert.deepEqual(other.plans(rotated),first)
  for(const mode of ['never','always','first','4','6','8']){
   const seq=pick(first,mode).seq
   const activated=seq.filter(([k])=>k==='r').length
   assert(activated<=1)
   const z=advance(structuredClone(src),seq)
   if(!over(z))assert.equal(z.e,4-activated)
  }
 }
}
console.log('PASS payment, cap, targets, one-shot debt, reborrowing, battle end, KO, passive, ultimate, blindness')
// Independent reproductions. Check the first tenable line with the extra energy.
{
 const {begin,advance,plans,pick}=arena('KeeperII'),s=begin(30161)
 while(s.turn<6)advance(s,pick(plans(s),'6').seq)
 const clean=advance(structuredClone(s),plans(s).no.seq)
 const charged=advance(structuredClone(s),plans(s).yes.seq)
 assert.equal(charged.boss,19);assert.equal(charged.life[0],6)
 assert.equal(charged.e,3);assert.equal(charged.turn,7)
 assert.equal(plans(charged).minKO,1)
 const free={...structuredClone(charged),e:4}
 advance(free,[['h',0],['u',0]])
 assert.equal(free.boss,0);assert.equal(living(free),3)
 advance(charged,plans(charged).no.seq)
 assert.equal(charged.life[0],0)
 advance(clean,pick(plans(clean),'6').seq)
 assert.equal(clean.boss,0);assert.equal(living(clean),3)
}
{
 const {begin,advance,plans,pick}=arena('KeeperI'),s=begin(30019)
 while(s.turn<7)advance(s,pick(plans(s),'6').seq)
 const clean=advance(structuredClone(s),plans(s).no.seq)
 assert.equal(clean.life[0],0)
 advance(s,plans(s).yes.seq)
 assert.equal(living(s),3);assert.equal(s.boss,0)
}
console.log('PASS 30019 and 30161')
