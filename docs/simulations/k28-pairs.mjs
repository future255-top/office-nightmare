// Synthetic, reproducible interaction coverage. Not a difficulty sample.
// Every affordable ordered pair in each composition, all living targets, both Keeper phases.
import assert from 'node:assert/strict'
import {routes} from './k28-run.mjs'
import {setup} from './k21-cards.mjs'
import {deal} from './k2-verify.mjs'
import {snapshot} from './k25-hand.mjs'
import {preview as ultimate} from './k26-ulti.mjs'
import {byKey} from './k25-collection.mjs'
const pairs=new Set(),variants=new Set()
const counts={hydra:0,early:0,late:0,withUlti:0,postDraw:0,charge:0}
const isUlt=k=>k.startsWith('!')
function candidates(a){
 return [...a.deck,'!0','!1','!2'].flatMap(k=>{
  const ult=isUlt(k),caster=ult?Number(k[1]):a.owner(k)
  const id=ult?'ulti'+a.slots[caster]:a.active(k)
  return (!ult&&a.targeted(k)?[0,1,2]:[0]).map(i=>({k,i,ult,caster,id,
   cost:ult?2:byKey.get(id).cost,rank:id+(a.up(k)?'II':'')}))
 })
}
function stage(a,b,t,late){
 const s=a.begin(b,97)
 const steps=t+(late?3:0)
 for(let j=0;j<steps;j++){
  // Reset the test fixture between turns so that no target can drop before the pair.
  s.life=a.life.slice()
  if(late)s.boss=68
  a.end(s)
 }
 assert.equal(s.t,t)
 if(b)assert.equal(s.late,late)
 s.life=a.life.map((hp,i)=>hp-[4,8,2][i])
 s.charge=6
 if(!b)s.ward=11
 return s
}
function probe(a,b,t,late){
 const base=stage(a,b,t,late),moves=candidates(a)
 for(const x of moves)for(const y of moves){
  if(x.k===y.k||x.ult&&y.ult||x.cost+y.cost>4)continue
  const s=structuredClone(base)
  const keys=[x,y].filter(m=>!m.ult).map(m=>m.k)
  deal(a,s,[...keys,...a.deck.filter(k=>!keys.includes(k))].slice(0,5))
  for(const z of [x,y]){
   const price=s.e
   if(z.ult){
    const p=ultimate(a,s,z.caster)
    assert.equal(p.energy,2)
    assert.equal(p.id,a.slots[z.caster])
   }
   a.cast(s,z.k,z.i)
   assert.equal(s.e,price-z.cost)
   assert.equal(s.charge,s.fired?0:6)
   if(b&&t===2)assert.equal(s.signer,z.caster)
  }
  assert.equal(s.fired!==0,x.ult||y.ult)
  assert.equal(s.e,4-x.cost-y.cost)
  assert(s.hand.length<=7)
  const intent=a.intent(s)
  if(b&&t===1)assert.equal(intent.target.length,s.e?1:3)
  const before=s.life.slice(),shield=s.sh.slice(),fire=s.fire[0]||0,bonus=Number(!s.ignited&&a.slots.includes(2))
  const res=a.end(s)
  assert.equal(res.tick,fire?fire+bonus:0)
  assert.deepEqual(res.target,intent.target)
  assert.deepEqual(res.forces,intent.forces)
  assert.deepEqual(s.life,before.map((n,i)=>Math.min(a.life[i],
   Math.max(0,n-Math.max(0,intent.forces[i]-shield[i]))+s.gains[i])))
  snapshot(a,s)
  if(x.ult||y.ult)counts.withUlti++
  if(x.id==='r')counts.postDraw++
  counts[b?(late?'late':'early'):'hydra']++
  pairs.add(x.id+' '+y.id);variants.add(x.rank+' '+y.rank)
 }
}
for(let t=0;t<3;t++)probe(setup(),0,t,false)
for(const {a,prize} of routes())if(prize!=='none'){
 for(let t=0;t<3;t++)for(const late of [false,true])probe(a,1,t,late)
 // From 5/6 every one- or two-cost card must unlock every living ultimate.
 for(const x of candidates(a))if(!x.ult&&x.cost<=2){
  const s=a.begin(1,63);s.charge=5
  deal(a,s,[x.k,...a.deck.filter(k=>k!==x.k)].slice(0,5))
  a.cast(s,x.k,x.i)
  for(const j of [0,1,2]){
   assert(a.available(s,j))
   const next=structuredClone(s)
   a.cast(next,'!'+j)
   assert.equal(next.charge,0)
   assert.equal(next.e,2-x.cost)
   assert(a.indices(next).every(i=>!a.available(next,i)))
   counts.charge++
  }
 }
}
for(const pair of pairs)assert(pairs.has(pair.split(' ').reverse().join(' ')))
assert.deepEqual([counts.hydra,counts.early,counts.late,pairs.size,variants.size,counts.charge],[510,38382,38382,338,698,2343])
console.log(JSON.stringify({counts,ordered:pairs.size,withRanks:variants.size}))
