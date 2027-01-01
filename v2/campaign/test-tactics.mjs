import test from 'node:test'
import assert from 'node:assert/strict'
import {contract,contracts} from '../live/contracts.mjs'
import {fightSeed,openingTactics} from '../live/opening-tactics.mjs'
import {action,context,dealt} from '../live/combat.mjs'
import {personality} from '../../docs/simulations/b8-campaign/personality.mjs'
import {aim} from '../../docs/simulations/b8-campaign/novice.mjs'
import {intent as keeper} from '../../docs/simulations/b4/keeper.mjs'
import {bonus} from '../../docs/simulations/b8-campaign/balance.mjs'
import {hydraSteps} from '../live/replay.mjs'
import * as p from './path.mjs'
const day=contracts[1]
const db=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}}
const keep=(seed,name=day)=>({...dealt(seed,'Elixir',name,'D5'),prize:'+v'})
function mix(n){
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return (n^(n>>>16))>>>0
}
test('D5 day · 512 seeds × two variants and opening redirection against offline models',()=>{
 const max=[48,32,28],team=max.map(hp=>({hp,max:hp}))
 for(let seed=1;seed<=512;seed++){
  const brain=openingTactics(seed,contract(day))
  for(const b of [0,1]){
   const stage=b+1,turn=b?5:4,key=mix(seed*65537+stage*251)||1
   assert.equal(fightSeed(seed,stage),key)
   assert.equal(bonus('C2',stage,turn+50),0)
   const sim=personality(stage,key,true,true)
   const s={heroes:{turn,team,boss:60},opening:{prev:0}}
   sim.begin(s,{phase:2,name:'basic'},false)
   const raw={b,t:turn-4,turn,life:max,late:true,base:12,target:[1]}
   brain.announce(raw,max)
   assert.equal(raw.tactics.variant,sim.current.id)
  }
  const plan=keeper({turn:1,life:max,boss:136,before:136,e:4})
  const to=aim(2,team,plan,{},mix(fightSeed(seed,2)+1)/2**32)
  const c=context(keep(seed)),s=c.a.begin(1,seed)
  assert.deepEqual(c.a.intent(s).target,[to??0])
  assert.equal(s.tactics.redirected,to!==null)
  assert.equal(c.a.intent(s).force,14)
  const next=action(c,{...s,loan:0},'end').after
  if(to!==null)assert.equal(next.tactics.redirected,false)
  assert.equal(next.prev,to??0)
 }
})
test('Hydra 1a · five direct HP once on full block, no change from preview',()=>{
 for(let seed=1;seed<100;seed++){
  const run=dealt(seed,'Elixir',day,'D5'),c=context(run)
  let s=run.s
  for(let i=0;i<3;i++)s=action(c,s,'end').after
  if(!s.tactics.variant)continue
  const i=s.target[0]
  for(const block of [12,13,16]){
   s.sh[i]=block
   const before=structuredClone(s)
   const f=action(c,s,'end')
   assert.equal(f.after.boss,s.boss-(block>=13?5:0))
   assert.equal(f.after.ward,s.ward)
   assert.deepEqual(s,before)
  }
  return
 }
 assert.fail('1a missing')
})
test('Keeper 2a · threshold, one target at zero energy, three cards including loan, no ultimate credit',()=>{
 for(let seed=1;seed<=300;seed++){
  const c=context(keep(seed))
  let s={...c.a.begin(1,seed),loan:0,boss:68}
  s=action(c,s,'end').after
  if(!s.tactics.variant||!s.hand.includes('r'))continue
  const target=s.target.slice()
  assert.equal(s.late,true)
  assert.notEqual(s.prev,target[0])
  assert.equal(c.a.intent({...s,e:0}).force,11)
  assert.deepEqual(c.a.intent({...s,e:0}).target,target)
  s.charge=c.a.cap
  s=action(c,s,'!0').after
  for(const k of ['r',...s.hand.filter(k=>k!=='r'&&c.a.cost(k)===1).slice(0,2)]){
   assert.equal(c.a.intent(s).force,11)
   s=action(c,s,k).after
  }
  const plan=c.a.intent(s)
  assert.equal(plan.force,s.weak?2:5)
  assert.deepEqual(plan.target,target)
  const after=action(c,s,'end').after
  assert.deepEqual(after.life,s.life.map((n,i)=>n-Math.max(0,plan.forces[i]-s.sh[i])))
  return
 }
 assert.fail('2a missing')
})
for(const [i,name] of contracts.entries())test(name+' · complete Hydra and Keeper arrival, reload each step',()=>{
 const store=db()
 let st=p.next(p.next(p.choose(p.next(p.fresh(undefined,name,'D5')),'Elixir',47)))
 for(const k of [...hydraSteps,'d']){
  if(st.phase!=='hydra')break
  st=p.saveTurn(st,{...st.run,s:action(context(st.run),st.run.s,k).after})
  assert.ok(p.writeSave(store,st))
  st=p.readSave(store)
 }
 assert.equal(st.phase,'03b')
 while(st.phase!=='prize1')st=p.next(st)
 st=p.next(p.commitReward(st,1,{key:'a',kind:'II'}))
 assert.ok(p.writeSave(store,st))
 const restored=p.readSave(store)
 const plan=r=>context(r).a.intent(r.s)
 assert.deepEqual(plan(restored.run),plan(st.run))
 assert.equal(plan(st.run).force,[12,14,15][i])
 assert.equal(p.ready({...st,edition:undefined}),false)
})
