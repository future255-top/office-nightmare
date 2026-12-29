import assert from 'node:assert/strict'
import {start,route,clear,preview,confirm} from './k29-map.mjs'
import {kitchens,limit} from './k29-injury.mjs'
const ids=[0,1,2],heal={kind:'heal'},up=key=>({kind:'II',key})
const reload=s=>JSON.parse(JSON.stringify(s))
const stops=s=>route(s).filter(x=>x.kind==='kitchen')
const open=s=>route(s).filter(x=>x.status==='open')
assert.deepEqual(kitchens,[3,6,9])
for(let n=1;n<=10;n++){
 const map=route(start(),n)
 assert.deepEqual(map.filter(x=>x.kind==='kitchen').map(x=>x.after),[3,6,9].filter(i=>i<=n))
 assert.equal(map.filter(x=>x.kind==='boss').length,n)
 map.forEach((v,i)=>{if(v.kind==='kitchen')assert.deepEqual([map[i-1].kind,map[i-1].level],['boss',v.after])})
}
let kitchenClaims=0
for(let mask=0;mask<8;mask++){
 let s=start()
 for(let n=1;n<=10;n++){
  assert.deepEqual(open(s),[{kind:'boss',level:n,status:'open'}])
  assert.equal(clear(s,n,[0,0,0]),s)
  const isStop=[3,6,9].includes(n)
  const before=JSON.stringify(s)
  const pending=clear(s,n,isStop?[12,0,0]:[12,8,7])
  assert.equal(JSON.stringify(s),before)
  assert.equal(clear(pending,n,[10,20,20]),pending)
  s=reload(pending)
  if(n===10)break
  assert.throws(()=>clear(s,n+1,[1,2,3]))
  assert.equal(confirm(s,n-1,ids,heal),s)
  const snapshot=JSON.stringify(s)
  const key=s.books.flat().find(c=>c.rank===1).key
  const upgrade=up(key),next=preview(s,ids,upgrade)
  assert.deepEqual(next,preview(s,ids,upgrade))
  let choice=upgrade
  if(isStop){
   assert.deepEqual(open(s),[{kind:'kitchen',after:n,status:'open'}])
   assert.deepEqual(next.give,[8,0,0])
   assert.deepEqual(next.pool.map(h=>h.hp),[22,16,14])
   assert.deepEqual(next.pool.map(limit),[48,24,21])
   assert.throws(()=>preview(s,ids,{kind:'NEW',key:'A',replace:'v'}))
   assert.throws(()=>preview(s,ids,{kind:'heal',key}))
   if(mask&(1<<(n/3-1)))choice=heal
   kitchenClaims++
  }else{
   assert.equal(open(s).length,0)
   assert.throws(()=>preview(s,ids,heal))
   assert.throws(()=>confirm(s,n,ids,heal))
  }
  assert.equal(JSON.stringify(s),snapshot)
  const done=reload(confirm(s,n,ids,choice))
  assert.equal(confirm(done,n,ids,heal),done)
  assert.equal(clear(done,n,[1,1,1]),done)
  assert.equal(done.history.length,n)
  if(choice===heal){
   assert.deepEqual(done.books,s.books)
   assert.deepEqual(done.pool.map(h=>h.hp),[48,32,28])
   assert(done.pool.every(h=>!h.wound))
   assert.deepEqual(done.history.at(-1).give,[0,0,0])
  }else{
   assert.equal(done.books.flat().filter(c=>c.rank===2).length,
    s.books.flat().filter(c=>c.rank===2).length+1)
  }
  s=done
 }
 assert.equal(s.won,10)
 assert.equal(open(s).length,0)
 assert(stops(s).every(x=>x.status==='done'))
 assert.equal(confirm(s,10,ids,heal),s)
}
// One named reserve, one forced bench and one emergency. Verify the following return.
let s=clear(start(),1,[22,10,5],'elixir')
assert.throws(()=>preview(s,ids,{kind:'NEW',key:'A',replace:'d'}))
s=confirm(s,1,ids,{kind:'NEW',key:'A',replace:'v'})
s=confirm(clear(s,2,[10,9,10]),2,ids,up('d'))
s=clear(s,3,[12,0,0])
assert.throws(()=>preview(s,ids,up('A')))
assert.throws(()=>preview(s,[0,1,3],up('w')))
const p=preview(s,[0,1,3],up('A'))
assert.deepEqual(p.pool.map(h=>h.hp),[28,16,14,32])
assert.deepEqual(p.give,[2,0,0,2])
assert.deepEqual(p.rest,[2])
assert.deepEqual(p.emergency,[1])
const full=confirm(s,3,ids,heal)
assert.deepEqual(full.pool.map(h=>h.hp),[48,32,28,34])
assert.deepEqual(full.history.at(-1).rest,[])
s=confirm(s,3,[0,1,3],up('A'))
assert.equal(clear(s,4,[0,0,0]),s)
s=clear(s,4,[10,12,8])
assert.throws(()=>preview(s,ids,up('A')))
s=confirm(s,4,ids,up('w'))
assert.deepEqual(s.pool.map(limit),[48,32,21,34])
s=confirm(clear(s,5,[18,20,18]),5,ids,up('a'))
assert.deepEqual(s.pool.map(limit),[48,32,28,34])
// A wounded fighter remains in reserve until a later kitchen. Healing includes the bench.
let q=confirm(clear(full,4,[0,8,12]),4,[3,1,2],up('l'))
q=confirm(clear(q,5,[4,8,12]),5,[3,1,2],up('t'))
assert.equal(q.pool[0].wound,true)
q=confirm(clear(q,6,[8,12,15]),6,[3,1,2],heal)
assert.deepEqual(q.pool.map(h=>h.hp),[48,32,28,34])
assert(q.pool.every(h=>!h.wound))
console.log('PASS', {campaigns:8,kitchenClaims,routeLengths:10,stops:kitchens})
