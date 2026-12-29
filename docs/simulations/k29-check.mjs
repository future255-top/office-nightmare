import assert from 'node:assert/strict'
import {limit,recruit,roster,victory,available,lock} from './k29-injury.mjs'
import {parties} from './k15-rules.mjs'
import {recover,maxHP} from './k16-match.mjs'
const ids=[0,1,2],add=a=>a.reduce((x,y)=>x+y,0)
const hp=s=>s.party.map(i=>s.pool[i].hp)
const start=roster()
const win=(h,extra=[])=>victory(3,start,ids,h,extra)
const lone=win([12,0,0]),one=win([12,0,0],[34])
const c=lock(lone,ids,'II')
assert.deepEqual(hp(c),[22,16,14])
assert.deepEqual(c.receive,[0,4,4])
assert.deepEqual(c.pool.map(limit),[48,24,21])
assert.deepEqual(c.give,[8,0,0])
assert.equal(lock(c,ids,'heal'),c)
assert.deepEqual(lock(JSON.parse(JSON.stringify(c)),ids,'NEW'),c)
assert.deepEqual(hp(lock(win([0,0,1]),ids,'II')),[24,16,7])
assert.throws(()=>lock(one,ids,'II'))
const x=lock(one,[0,1,3],'II')
assert.deepEqual(hp(x),[28,16,32])
assert.deepEqual(x.give,[2,0,0,2])
assert.deepEqual(x.rest,[2]);assert.deepEqual(x.emergency,[1])
assert.deepEqual(hp(lock(one,[0,3,2],'II')),[28,32,14])
const two=win([12,0,0],[34,40]) // synthetic fifth slot to check availability only
assert.throws(()=>lock(two,[0,1,3],'II'))
assert.deepEqual(hp(lock(two,[0,3,4],'II')),[30,34,40])
const safe=lock(one,ids,'heal')
assert.deepEqual(hp(safe),[48,32,28])
assert.deepEqual(safe.rest,[])
assert.deepEqual(lock(safe,ids,'II'),safe)
assert.throws(()=>win([0,0,0]))
assert.throws(()=>lock(one,[0,0,0],'heal'))
assert.throws(()=>win([49,0,0]))
assert.throws(()=>lock(one,[0,3,5],'II'))
assert.throws(()=>lock(one,[0,3,2],'heal+II'))
// A benched hero has served the suspension but keeps the wound.
// A repeat KO never compounds the reduction. One won fight alive clears it.
const after=victory(4,x.pool,x.party,[18,0,22])
assert.deepEqual(after.pool.map(limit),[48,24,21,34])
const y=lock(after,[0,2,3],'NEW')
assert.deepEqual(hp(y),[33,14,28])
assert.deepEqual(y.rest,[1]);assert.equal(add(y.give),0)
const cleared=victory(5,y.pool,y.party,[1,1,1])
assert.deepEqual(cleared.pool.map(limit),[48,24,28,34])
assert.deepEqual(cleared.pool.map(h=>h.hp),[25,16,15,18])
assert.deepEqual(start,roster())
assert.deepEqual(hp(lock(win([32,29,25]),ids,'II')),recover([32,29,25],'half').slice(0,3))
assert.deepEqual(lock(one,[0,1,3],'II'),x)
assert.equal(limit({...recruit(34),wound:true}),26)
let transitions=0,permutations=0,low=Infinity
for(const slot of [0,1,2,3]){
 const rest=[0,1,2,3].filter(i=>i!==slot)
 for(const h of rest)for(const j of rest.filter(v=>v!==h)){
  const k=rest.find(v=>v!==h&&v!==j)
  // All two-fallen campaigns for every ordered trio of four known heroes.
  for(let n=1;n<=maxHP[h];n++)for(const wound of [false,true]){
   const party=[h,j,k]
   const v=victory(2,party.map(i=>recruit(maxHP[i])),ids,[n,0,0],[])
   const a=lock(v,ids,'II')
   assert.equal(a.pool[0].hp,n+Math.ceil((maxHP[h]-n)/2)-8)
   low=Math.min(low,a.pool[0].hp)
   const pool=maxHP.map(recruit)
   pool[slot].wound=wound
   pool[slot].hp=wound?Math.ceil(pool[slot].max/2):maxHP[slot]
   const s=victory(5,pool,party,[n,0,0])
   const teams=parties.filter(p=>available(s,p))
   assert.equal(teams.length,2)
   for(const p of teams){
    const t=lock(s,p,'NEW')
    assert(t.party.includes(h)&&t.party.includes(slot))
    assert.equal(t.rest.length,1);assert.equal(t.emergency.length,1)
    assert.equal(t.give[h],2);assert.equal(t.give[slot],2)
    assert.equal(add(t.give),add(t.receive))
    assert.equal(add(t.receive),4)
    permutations++
   }
  }
 }
}
assert.equal(low,7)
// Synthetic reserve size test, with token stats only, no fictional card sets.
for(let count=3;count<=10;count++)for(let mask=0;mask<7;mask++){
 const h=ids.map(i=>mask>>i&1?0:1)
 const s=win(h,Array(count-3).fill(34))
 let valid=0
 for(let i=0;i<count;i++)for(let j=i+1;j<count;j++)for(let k=j+1;k<count;k++){
  const p=[i,j,k]
  const have=count-h.filter(n=>!n).length
  const required=Math.max(0,3-have)
  const expected=p.filter(t=>h[t]===0).length===required
  assert.equal(available(s,p),expected)
  const healed=lock(s,p,'heal')
  assert.equal(add(healed.give),0);assert.equal(healed.pool.some(z=>z.wound),false)
  if(!expected)continue
  valid++
  for(const fee of [0,4,6]){
   const t=lock(s,p,'II',fee)
   assert.equal(t.emergency.length,required)
   assert.equal(add(t.give),add(t.receive))
   assert.equal(add(t.give),required*fee)
   assert(t.pool.every(z=>z.hp>=1&&z.hp<=limit(z)))
   transitions++
  }
 }
 assert(valid>0)
}
console.log({permutations,transitions,lowestLoneDonor:low})
