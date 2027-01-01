import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts} from '../live/contracts.mjs'
import {action,context,retryRun,outcome} from '../live/combat.mjs'
import {hydraSteps,keeperSteps} from '../live/replay.mjs'
import {recoverParty,support} from '../live/opening-recovery.mjs'
import {roster} from '../../docs/simulations/k29-injury.mjs'
import {aidFor} from '../../docs/simulations/b8-campaign/personality.mjs'
import {initialHealth,recoverVictory} from '../../docs/simulations/b5/recovery.mjs'
import {restore} from '../../docs/simulations/b8-campaign/d2.mjs'

const start=name=>p.next(p.next(p.choose(p.next(p.fresh(undefined,name,'D5')),'Elixir',47)))
function play(st,steps){
 const phase=st.phase
 for(const k of steps){
  if(st.phase!==phase)break
  const f=action(context(st.run),st.run.s,k)
  assert.ok(f,k)
  st=p.saveTurn(st,{...st.run,s:f.after})
  assert.ok(p.ready(st))
 }
 return st
}
function claim(st,phase,team,key){
 for(let i=0;i<6&&st.phase!==phase;i++)st=p.next(st)
 assert.equal(st.phase,phase)
 return p.commitReward(st,team,{key,kind:'II'})
}
const keeper=(name,team=0)=>p.next(claim(play(start(name),[...hydraSteps,'d']),'prize1',team,'a'))
function lose(st){
 for(let i=0;i<20&&outcome(st.run.s)==='active';i++)st=play(st,['end'])
 assert.equal(outcome(st.run.s),'loss')
 return st
}
function db(){
 const m=new Map()
 return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}
}
function recoverSafe(st){
 const d=db()
 assert.ok(p.writeSave(d,st))
 d.setItem(p.checkpoint,'!')
 d.setItem(p.checkpoint+':backup','!')
 return p.readSave(d)
}
for(const [i,name] of contracts.entries()){
 test(name+' · both wins through second claim, D2 recovery excludes fallen and respects caps',()=>{
  let st=keeper(name,1)
  assert.deepEqual(st.run.s.life,[[34,31,27],[34,27,23],[34,27,23]][i])
  st=play(st,[...keeperSteps,'d'])
  assert.equal(st.phase,'04b')
  const hp=st.run.s.life.slice()
  st=claim(st,'prize2',1,'u')
  assert.equal(st.phase,'done')
  assert.equal(st.claims.length,2)
  assert.ok(p.ready(st))
  const d=db()
  assert.ok(p.writeSave(d,st))
  assert.deepEqual(p.readSave(d).pool,st.pool)
  ;[3,1,2].forEach((id,j)=>{
   const hero=st.pool[id]
   assert.equal(hero.wound,!hp[j])
   const half=Math.ceil((hero.max+hp[j])/2)
   assert.equal(hero.hp,Math.min(hero.max,half+(hp[j]?(i===0?6:4):0)))
  })
  assert.equal(st.pool[0].hp,[41,35,34][i])
 })
 test(name+' · five losses per boss, no free assistance on reload, draw or stale save',()=>{
  for(let st of [start(name),keeper(name)]){
   const initial=st.run.s.life.slice(),pool=structuredClone(st.pool)
   for(let attempt=1;attempt<=5;attempt++){
    st=lose(st)
    assert.equal(recoverSafe(st).run.attempt,attempt-1)
    const previous=st.run
    const restart=retryRun(st.run,st.pool)
    assert.deepEqual(restart,retryRun(st.run,st.pool))
    st=p.saveTurn(st,restart)
    assert.equal(st.run.attempt,attempt)
    assert.equal(p.saveTurn(st,previous),st)
    const expected=st.run.s.b&&i!==0&&attempt%2?'hp':attempt===2||attempt===5?'card':'energy'
    assert.equal(st.run.aid,expected)
    assert.equal(st.run.s.e,expected==='energy'?5:4)
    if(expected==='card')assert.ok(st.run.s.hand.includes('v'))
    assert.deepEqual(st.pool,pool)
    assert.deepEqual(st.run.s.life,initial.map((n,j)=>Math.min(st.run.max[j],n+(expected==='hp'?[6,4,2][i]:0))))
    const recovered=recoverSafe(play(st,['end']))
    assert.deepEqual(recovered.run.s,st.run.entry)
    const draw=p.saveTurn(st,{...st.run,s:{...st.run.s,boss:0,life:[0,0,0]}})
    assert.deepEqual(draw.run,st.run)
    assert.equal(draw.retry,'draw')
   }
  }
 })
}
test('D5 · compare 384 aid choices with simulator and two recoveries including injury',()=>{
 const party=['aegis','chronos','ember'],max={aegis:48,chronos:32,ember:28}
 for(let code=0;code<64;code++){
  const pool=roster(),hp=initialHealth()
  party.forEach((id,i)=>{pool[i].hp-=2*((code>>(2*i))&3);hp[id].hp=pool[i].hp})
  for(let n=0;n<6;n++)assert.equal(support(n,pool,contracts[1]).aid,aidFor('D',n,party,hp,max))
  const life=[pool[0].hp,code%2?0:pool[1].hp,pool[2].hp]
  for(const boss of [1,2]){
   const expected=recoverVictory(hp,{boss,participants:party},{life}).health
   if(boss===2)restore(expected)
   const result=recoverParty(boss,pool,[0,1,2],life,[],contracts[1])
   assert.deepEqual(result.pool.map(x=>x.hp),party.map(id=>expected[id].hp))
  }
 }
})
test('Home Office · missing 6 useful HP → energy, 8 → +6 per hero capped by wound',()=>{
 const pool=roster()
 pool[0].wound=true
 pool[0].hp=30
 pool[1].hp=31
 pool[2].hp=27
 assert.equal(support(1,pool,contracts[0]).aid,'energy')
 pool[1].hp=29
 assert.deepEqual(support(1,pool,contracts[0]),{aid:'hp',life:[36,32,28]})
})
