import test from 'node:test'
import assert from 'node:assert/strict'
import {position} from './dashboard-fixtures.mjs'
import {contracts,encounterScale} from '../live/contracts.mjs'
import {applyHit,intent} from '../../docs/simulations/b4/dashboard.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {canAim} from '../../docs/simulations/b7-model-cards.mjs'
import {starters} from './inbox-fixtures.mjs'

function strike(m,s){
 const prior=structuredClone(s),plan=m.intent(s)
 const step=m.step(s,['end'])
 assert.deepEqual(s,prior)
 if(step.result.strike)assert.deepEqual(step.result.strike,plan)
 else assert.equal(step.result.tick,s.heroes.boss)
 return step
}
for(const [i,difficulty] of contracts.entries()){
 const scale=encounterScale(difficulty).strike
 test(difficulty+' · Filter, DAX, crystal capacity and no spill',()=>{
  const {s,m}=position({i,hand:['u','a','w']})
  const hp=s.heroes.boss
  assert.equal(m.intent(s).force,scale(20))
  assert.throws(()=>m.step(s,['u']))
  assert.throws(()=>m.step(s,['u',0]))
  assert.throws(()=>m.step(s,['w','boss']))
  const first=m.step(s,['u','filter'])
  assert.deepEqual(first.hits.map(h=>[h.lost,h.excess]),[[8,2]])
  assert.equal(first.state.heroes.boss,hp)
  assert.equal(first.state.heroes.ward,2)
  assert.equal(m.intent(first.state).force,scale(14))
  assert.throws(()=>m.step(first.state,['a','filter']))
  assert.deepEqual(m.intent(first.state).playerTargets,['boss','dax'])
  const weakened=m.step(first.state,['w']).state
  assert.equal(m.intent(weakened).force,scale(11))
  const second=m.step(weakened,['a','dax']).state
  assert.equal(second.heroes.boss,hp)
  assert.equal(second.heroes.ward,0)
  assert.deepEqual(m.intent(second).playerTargets,['boss'])
  strike(m,second)
  const spread=position({i,turn:2,hand:['a']})
  assert.deepEqual(spread.m.intent(spread.s).forces,Array(3).fill(scale(10)))
  const cut=spread.m.step(spread.s,['a','dax']).state
  assert.deepEqual(spread.m.intent(cut).forces,Array(3).fill(scale(7)))
  strike(spread.m,cut)
  if(i===2){
   assert.throws(()=>intent(s.opening))
   assert.throws(()=>applyHit(s.opening,{target:'boss',amount:3}))
  }
 })
 test(difficulty+' · Skreslená mierka keeps the original source and honors weakening, redirect and cancellation',()=>{
  for(const [filter,dax] of [[8,8],[0,8],[8,0]]){
   const {s,m}=position({i,beam:true,filter,dax,turn:4,hand:['d','a','A','w','u']})
   const id=filter?'filter':'dax'
   assert.equal(s.tactics.crystal,id)
   assert.equal(m.intent(s).force,scale(18))
   const hit=m.step(s,['d',id]).state
   assert.equal(m.intent(hit).force,scale(8))
   const weak=m.step(hit,['w']).state
   assert.equal(m.intent(weak).force,scale(5))
   const redirected=m.step(weak,['A']).state
   assert.deepEqual(m.intent(redirected).target,[0])
   strike(m,redirected)
   const clean=m.step(hit,['a',id]).state
   assert.equal(m.intent(clean).force,0)
   assert.deepEqual(strike(m,clean).result.loss,[0,0,0])
   if(filter&&dax){
    const different=m.step(s,['u','dax']).state
    assert.equal(m.intent(different).force,scale(18))
   }
  }
 })
 test(difficulty+' · 40 individual cards and ten ultimates, targets and payment',()=>{
  const seen=new Set(),ulti=new Set()
  for(const c of cards){
   const team=[...new Set([c.heroId,...starters])].slice(0,3)
   const {m,s}=position({i,team,hand:[c.key],charge:6})
   s.heroes.curseUntil=1
   const legal=m.moves(s)
   for(const k of [c.key,'!0']){
    const moves=legal.filter(x=>x[0]===k)
    assert.ok(moves.length,k)
    if(canAim(s,k))assert.deepEqual(moves.map(x=>x[1]),['boss','filter','dax'])
    for(const move of moves){
     const x=m.step(s,move)
     assert.equal(x.state.heroes.usedBy,k==='!0'?c.heroId:null)
     if(k!=='!0')assert.ok(!x.state.heroes.hand.includes(k))
     if(move[1]==='filter'||move[1]==='dax'){
      assert.ok(x.hits.some(h=>h.target===move[1]))
      assert.ok(x.hits.filter(h=>h.target===move[1]).reduce((a,h)=>a+h.lost,0)<=8)
     }
     strike(m,x.state)
    }
   }
   seen.add(c.key)
   ulti.add(c.heroId)
  }
  assert.equal(seen.size,40)
  assert.equal(ulti.size,10)
 })
}
test('chain stops after break, a spent ward never refills from a player action',()=>{
 const {s,m}=position({team:['volt','aegis','chronos'],charge:6,hand:['u','d']})
 const ult=m.step(s,['!0','filter'])
 assert.deepEqual(ult.hits.map(h=>h.lost),[6,2])
 assert.equal(ult.state.heroes.boss,s.heroes.boss)
 const spent=m.step(s,['u','boss']).state
 assert.equal(spent.heroes.ward,0)
 assert.equal(m.step(spent,['d','dax']).state.heroes.ward,0)
})
test('repair, broken link, fixed 61/60 boundary, one card bonus suppressed only once',()=>{
 const {s,m}=position({turn:3,boss:61,filter:0,dax:5,hand:['a']})
 const crossed=m.step(s,['a','boss']).state
 assert.ok(crossed.heroes.boss<=60)
 assert.equal(m.intent(crossed).phase,1)
 const repair=strike(m,crossed)
 assert.deepEqual(repair.result.restored,{target:'filter',amount:8})
 assert.equal(repair.result.next.energyPenalty,1)
 assert.equal(repair.state.heroes.ward,4)
 assert.equal(m.intent(m.advance(crossed,repair).state).phase,2)
 const broken=m.step(s,['a','dax']).state
 const stopped=strike(m,broken).result
 assert.equal(stopped.restored,null)
 assert.equal(stopped.interrupted,true)
 assert.equal(stopped.next.energyPenalty,0)
 const late=position({turn:3,boss:60,dax:0})
 const effect=strike(late.m,late.s)
 assert.equal(effect.result.restored,null)
 assert.equal(effect.result.next.energyPenalty,0)
 assert.equal(effect.state.blockFirstCombo,true)
 const following=position({turn:4,boss:60,hand:['d','v','u'],charge:6})
 const t={...following.s,blockFirstCombo:true}
 const guarded=following.m.step(t,['v',0]).state
 assert.equal(guarded.blockFirstCombo,true)
 const bash=following.m.step(guarded,['d','boss'])
 assert.equal(bash.blockedCombo,'d')
 assert.equal(bash.state.blockFirstCombo,false)
 assert.equal(bash.hits[0].amount,4)
 const hit=following.m.step(bash.state,['!1','boss'])
 assert.equal(hit.hits[0].amount,18)
})
test('lethal fire cancels both attack and restoration, simultaneous reflection draws',()=>{
 const {m,s}=position({turn:3,boss:5,dax:0})
 s.heroes.fire=[4,5]
 const win=strike(m,s)
 assert.equal(win.state.outcome,'win')
 assert.equal(win.result.restored,null)
 assert.equal(win.result.strike,null)
 const draw=position({turn:3,boss:3,dax:0,filter:0,life:[1,0,0],charge:6})
 const reflected=strike(draw.m,draw.m.step(draw.s,['!0']).state)
 assert.equal(reflected.state.outcome,'draw')
 assert.equal(reflected.state.opening,null)
 assert.equal(reflected.result.reflected,4)
})
