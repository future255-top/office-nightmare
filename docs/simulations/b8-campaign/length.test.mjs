import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {paths,initial,run} from './length.mjs'
import {draft,prototype} from './prototypes.mjs'
import {cards} from '../b2-cards.mjs'
import {initialHealth} from '../b5/recovery.mjs'

const team=['chronos','ember','aegis']
function open(id){
 const slots=cards.filter(c=>c.kind==='base').map(c=>({id:c.id,tier:'I'}))
 const s=initial({hp:initialHealth(),seed:2},id,team,slots)
 return [prototype(id),s]
}
test('same seven rescues, last two bosses and four kitchens in 15',()=>{
 for(const [n,p] of Object.entries(paths)){
  assert.equal(new Set(p).size,+n)
  assert.deepEqual(p.slice(0,7),[1,2,3,4,5,6,7])
  assert.deepEqual(p.slice(-2),[9,10])
  assert.equal(p.filter(x=>Object.hasOwn(draft,x)).length,+n-10)
 }
 assert.equal(paths[15].slice(0,-1).filter((_,i)=>i%3===2).length,4)
})
test('Firewall alternates ward, Admin alternates restrictions',()=>{
 for(const id of ['Firewall','Admin']){
  const [m,s]=open(id)
  const t=m.step(s,['end']).state,u=m.step(t,['end']).state
  if(id==='Firewall')assert.deepEqual([s,t,u].map(x=>x.heroes.ward),[7,0,7])
  else assert.deepEqual([s,t,u].map(x=>[x.heroes.energy,x.heroes.hand.length]),[[5,5],[4,5],[5,4]])
 }
})
test('Archivist lock expires, KPI and copying respect limits',()=>{
 const [m,s]=open('Archivist')
 s.blocked=[s.heroes.hand[0]]
 assert(m.moves(s).every(([k])=>k!==s.blocked[0]))
 assert.deepEqual(m.step(s,['end']).state.blocked,[])
 const [k,t]=open('KPI')
 const a=k.intent(t).force
 t.played=['v','d','w']
 assert.equal(k.intent(t).force,a-4)
 const [r,u]=open('Replicator')
 const b=r.intent(u).force
 u.previousDirect=20
 assert.equal(r.intent(u).force,b+5)
})
test('paired inputs and matching histories, no victories fabricated',()=>{
 const data=JSON.parse(readFileSync(new URL('length.json',import.meta.url)))
 assert.equal(data.length,420)
 assert.equal(new Set(data.map(r=>[r.seed,r.rescue,r.n,r.rotate].join('/'))).size,data.length)
 for(let i=0;i<data.length;i+=6){
  const prefix=r=>r.fights.filter(([id])=>Number.isInteger(id)&&id<=7)
  for(const r of data.slice(i,i+6)){
   assert.deepEqual(prefix(r),prefix(data[i]))
   const victories=r.fights.filter(f=>f[2]).map(f=>f[0])
   assert.deepEqual(victories,paths[r.n].slice(0,victories.length))
   assert.equal(r.won,victories.length===r.n)
   assert.equal(r.attempts,r.losses+victories.length)
   assert.equal(r.turns,r.fights.reduce((n,f)=>n+f[1],0))
  }
 }
 assert.deepEqual(run([1]),data.filter(r=>r.seed===1))
})
