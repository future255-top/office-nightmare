import {setup,byKey} from './k212-audit.mjs'
import {arena} from './k211-loan.mjs'
import {parties,tradable} from './k15-rules.mjs'
import assert from 'node:assert/strict'
assert.equal(byKey.size,16)
assert.equal(new Set([...byKey.values()].map(c=>c.id)).size,16)
for(const [state,prize,prior] of [['normal','','KeeperI'],['normal','+r','KeeperII'],['hydra','','HydraI']]){
 const current=setup(0,state,prize),old=arena(prior)
 for(const seed of [30006,30019,30161,50040]){
  const s=current.begin(seed)
  assert.deepEqual(s,old.begin(seed))
  assert.deepEqual(current.plans(s),old.plans(s))
 }
}
for(const [team,slots] of parties.entries()){
 const first=setup(team,'normal')
 assert.deepEqual(first.a.slots,slots)
 for(const id of first.a.deck){
  const paths=['','+'+id,...(tradable(id)?['*'+id]:[])]
  for(const prize of paths){
   const ctx=setup(team,'normal',prize),s=ctx.begin(30001)
   s.hand=[id];s.pile=ctx.a.deck.filter(k=>k!==id);s.discard=[]
   const before=structuredClone(s)
   const offers=ctx.plans(s)
   assert.deepEqual(s,before)
   const k=ctx.a.active(id)
   assert.equal(!!offers.yes,k==='r')
   ctx.cast(s,id,0)
   assert.equal(s.loan,Number(k==='r'))
   assert.equal(s.hand.length,0);assert.deepEqual(s.discard,[id])
   if(k==='r')assert.equal(s.e,prize==='+r'?6:5)
   if(k==='B'){assert.equal(s.e,1);assert.equal(s.boss,120)}
   if(!slots.includes(1))assert(!s.loan)
  }
 }
}
console.log('PASS 16 IDs, aliases, blocked loan on swap, all teams, no mutation and K2.11 crosschecks')
