import test from 'node:test'
import assert from 'node:assert/strict'
import {administrator,activate,pick} from './admin.mjs'
import {cards} from '../b2-cards.mjs'
import {initialHealth} from '../b5/recovery.mjs'
import {initial} from './length.mjs'
const slots=cards.filter(c=>c.kind==='base').map(c=>({id:c.id,tier:'I'}))
const m=administrator(9)
function setup(locks,hand=['a','u','g','p','w']){
 const s=initial({hp:initialHealth(),seed:2},'Admin',['aegis','ember','chronos'],slots)
 s.heroes.hand=hand
 s.heroes.pile=s.deck.map(c=>c.key).filter(k=>!hand.includes(k))
 return activate({...s,keys:0,wasted:0,secret:false},locks)
}
const step=(s,...move)=>m.step(s,move).state
test('strict half HP, distinct locks, incompatible pair excluded',()=>{
 for(let seed=1;seed<=1000;seed++){
  const h=setup([]).heroes
  assert.equal(pick({...h,boss:87},seed).length,1)
  const locks=pick({...h,boss:86},seed)
  assert.equal(new Set(locks).size,2)
  assert.ok(!(locks.includes('access')&&locks.includes('power')))
 }
})
test('unspent keys retained across two turns and phase change',()=>{
 let s=setup(['power'])
 s.keys=3
 s.heroes.boss=s.opening.before=s.opening.boss=90
 s=step(s,'a')
 s=step(s,'end')
 assert.equal(s.heroes.energy,4)
 s=step(s,'end')
 assert.equal(s.keys,3)
 assert.equal(s.locks.length,2)
 assert.equal(m.start(setup([])).keys,0)
})
test('one trigger per restriction, full key ring, attack ignores shield',()=>{
 let s=setup(['access','watch'])
 s.keys=2
 s=step(step(s,'u'),'g')
 assert.equal(s.keys,3)
 s=step(s,'a')
 assert.equal(s.wasted,1)
 assert.equal(s.locks.length,0)
 s.heroes.ward=12
 const n=step(s,'keys','attack')
 assert.equal(n.heroes.boss,s.heroes.boss-20)
 assert.equal(n.heroes.ward,12)
 assert.throws(()=>step(n,'keys','attack'))
})
test('all rewards, hand cap, limited to survivors',()=>{
 const s=setup(['heal'])
 s.keys=3
 const n=step(s,'keys','energy')
 assert.equal(n.heroes.energy,7)
 assert.equal(n.heroes.hand.length,7)
 s.heroes.team[2].hp=0
 const b=step(s,'keys','shield')
 assert.deepEqual(b.heroes.team.map(t=>t.shield),[8,8,0])
 assert.equal(b.keys,1)
})
test('secret trio cancels both locks even if thresholds unmet',()=>{
 let s=setup(['wall','watch'])
 for(const k of ['g','p','a'])s=step(s,k)
 assert.ok(s.secret)
 assert.equal(s.keys,2)
 assert.equal(s.heroes.ward,0)
 assert.equal(s.locks.length,0)
})
test('watch stops before attack and activated power ends on ordered pair',()=>{
 let s=setup(['watch'])
 assert.equal(m.intent(s).force,19)
 s=step(step(s,'a'),'u')
 assert.equal(m.intent(s).force,15)
 s=setup(['power'],['r','d','w','g','a'])
 assert.equal(s.heroes.energy,4)
 s=step(step(s,'r'),'d')
 assert.equal(s.keys,1)
 assert.equal(s.heroes.energy,5)
})
test('declining a reward remains legal and holding differs from automatic use',()=>{
 const s=setup([])
 s.keys=3
 assert.deepEqual(administrator(9,'now').special(s),[['keys','attack']])
 assert.deepEqual(m.special(s),[])
 s.heroes.boss=20
 assert.deepEqual(m.special(s),[['keys','attack']])
 assert.deepEqual(administrator(9,'none').special(s),[])
})
test('access lasts a second turn and gives the fifth card back on break',()=>{
 let s=setup(['access'])
 assert.equal(s.heroes.hand.length,4)
 assert.equal(step(s,'end').heroes.hand.length,4)
 s=step(step(s,'a'),'g')
 assert.equal(s.heroes.hand.length,3)
 assert.equal(s.keys,1)
 assert.equal(s.wasted,0)
})
test('healing cut halves actual gain',()=>{
 const s=setup(['heal'])
 s.heroes.team[0].hp-=10
 const n=step({...s,regen:{id:'aegis',amount:6}},'end')
 assert.equal(n.heroes.team[0].hp,n.opening.life[0])
 assert.equal(n.heroes.team[0].hp,n.heroes.team[0].max-10-15+3)
})
test('reserve policy holds full set until phase two',()=>{
 const s=setup([])
 s.keys=3
 const reserve=administrator(9,'reserve')
 assert.deepEqual(reserve.special(s),[])
 s.opening.before=s.heroes.boss=86
 assert.deepEqual(reserve.special(s),[['keys','attack']])
})
