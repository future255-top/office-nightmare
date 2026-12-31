import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as p from '../../v2/campaign/path.mjs'
import {rescuable} from '../../v2/campaign/catalog.mjs'
import {action,context,prize,retryRun} from '../../v2/live/combat.mjs'
import {afterHydra,fight} from './b4-controls.mjs'
import {injuryCases,injuryStudy,rewardEntries,withoutFee} from './b4-returns.mjs'

const stress=(seed,hero='Oracle')=>afterHydra(seed,hero,'firstTwo')
const cases=[[1004,[7,11,7]],[1018,[0,1,7]],[1027,[4,0,7]],[1019,[6,3,0]],
 [1045,[1,0,0]],[1028,[0,2,0]],[1094,[0,0,4]]]

test('Every survivor mask comes from legal Hydra moves on each rescue route',()=>{
 for(const [seed,hp] of cases){
  let reference
  for(const name of rescuable){
   const {hydra,reward}=stress(seed,name)
   let st=p.next(p.next(p.choose(p.next(p.fresh()),name,seed)))
   const ctx=context(st.run)
   let actions=0
   for(const [key,aim] of hydra.moves){
    if(key==='end')actions=0
    else assert(++actions<=2)
    const step=action(ctx,st.run.s,key,aim)
    assert(step)
    st=p.saveTurn(st,{...st.run,s:step.after})
   }
   assert.deepEqual(st.run.s.life,hp)
   assert.deepEqual(st.rescued,[name])
   for(let i=0;i<4;i++)st=p.next(st)
   assert.deepEqual(st,reward)
   const down=hp.flatMap((n,i)=>n?[]:[i+1])
   if(name==='Elixir'){
    assert.deepEqual(p.teams(st),down.length?down:[0,1,2,3])
    continue
   }
   assert.deepEqual(p.teams(st),[0])
   const {runs}=rewardEntries(st,0)
   for(const run of Object.values(runs)){
    assert.equal(run.rescue,name)
    delete run.rescue
   }
   reference??=runs
   assert.deepEqual(runs,reference)
  }
 }
})

test('One fall: replace Chronos or transfer two HP each, with the right cap',()=>{
 const {hydra,down,parties:[base,sub]}=injuryCases(1027)
 assert.deepEqual(down,[1])
 assert.deepEqual(base.plan.emergency,[1])
 assert.deepEqual(base.plan.give,[2,0,2])
 assert.deepEqual(base.plan.receive,[0,4,0])
 assert.deepEqual(base.runs['+v'].s.life,[24,16,16])
 assert.deepEqual(base.runs['+v'].max,[48,24,28])
 assert.deepEqual(sub.plan.rest,[1])
 assert.deepEqual(sub.plan.emergency,[])
 assert.deepEqual(sub.plan.give,[0,0,0,0])
 assert.deepEqual(sub.runs['+v'].s.life,[26,34,18])
 assert.deepEqual(sub.runs['+v'].max,[48,34,28])
 assert.deepEqual(withoutFee(hydra,base.runs['+v']).s.life,[26,16,18])
 assert.deepEqual(withoutFee(hydra,sub.runs['+v']),sub.runs['+v'])
})

test('Two falls: single donor pays eight or two donors split four; no extra healing',()=>{
 const {hydra,parties:[base,left,right]}=injuryCases(1028)
 assert.deepEqual(base.plan.emergency,[0,2])
 assert.deepEqual(base.plan.give,[0,8,0])
 assert.deepEqual(base.plan.receive,[4,0,4])
 const run=base.runs['+a'],copy=structuredClone(run)
 assert.deepEqual(run.max,[36,32,21])
 assert.deepEqual(run.s.life,[24,9,14])
 const free=withoutFee(hydra,run)
 assert.deepEqual(free.s.life,[24,17,14])
 assert.equal(free.s.startLife,55)
 assert.deepEqual(free.max,run.max)
 assert.deepEqual(free.entry,free.s)
 assert.deepEqual(run,copy)
 for(const [group,rest,emergency,hp] of [[left,0,2,[32,15,14]],[right,2,0,[24,15,32]]]){
  assert.deepEqual(group.plan.rest,[rest])
  assert.deepEqual(group.plan.emergency,[emergency])
  assert.deepEqual(group.plan.give,[0,2,0,2])
  assert.equal(group.plan.receive[emergency],4)
  assert.deepEqual(group.runs['+a'].s.life,hp)
 }
})

test('Upgrades and trades keep the party, deck order and original owner, never the recruit',()=>{
 for(const [seed] of cases.slice(1)){
  const {parties}=injuryCases(seed)
  for(const {runs,plan} of parties){
   const count=plan.party.includes(3)?(plan.party.includes(0)?11:12):17
   assert.equal(Object.keys(runs).length,count)
   assert(!runs['*d'])
   for(const [id,run] of Object.entries(runs)){
    const slot=id[1],ctx=context(run).a,owner=prize.owner(slot)
    assert(owner!==3&&plan.party.includes(owner))
    assert.equal(ctx.slots[ctx.owner(slot)],owner)
    assert.equal(ctx.active(slot),id[0]==='*'?'ABC'[owner]:slot)
    assert.equal(ctx.up(slot),id[0]==='+')
    assert.deepEqual(run.s,runs['+'+slot].s)
    assert.equal(new Set(ctx.deck.map(ctx.active)).size,9)
   }
  }
 }
 const {reward}=stress(1027,'Elixir')
 assert.throws(()=>rewardEntries(reward,0))
 for(const move of [{kind:'II',key:'l'},{kind:'II',key:'a'},{kind:'NEW',key:'A',replace:'d'},
  {kind:'NEW',key:'C',replace:'v'}])assert.equal(p.commitReward(reward,2,move),reward)
})

test('Swapping Borrowed Time for Echo does not issue a loan; Aegis really redirects',()=>{
 const {parties:[{runs}]}=injuryCases(1027)
 const run=runs['*r'],step=action(context(run),run.s,'r')
 assert.deepEqual([step.after.e,step.after.loan,step.after.boss],[2,0,128])
 const loan=runs['+r'],paid=action(context(loan),loan.s,'r')
 assert.deepEqual([paid.after.e,paid.after.loan],[6,1])
 const guard=runs['*g'],ctx=context(guard)
 const result=fight(guard,'plan')
 let s=guard.s,redirected=0
 for(const [key,aim] of result.moves){
  const next=action(ctx,s,key,aim).after
  if(key==='g'){
   assert.equal(ctx.a.active(key),'A')
   assert.equal(next.sh[0]-s.sh[0],11)
   assert.equal(s.e-next.e,1)
   if(s.target.length===1&&s.target[0]!==0){
    assert.deepEqual(ctx.a.intent(next).target,[0])
    redirected++
   }
  }
  s=next
 }
 assert(redirected>0)
 assert.deepEqual(s,result.s)
 assert.equal(result.result,'win')
 assert.equal(fight(runs['+g'],'plan').result,'loss')
})

test('All legal returns survive a real claim, reload, failed save mirrors and legacy retry exactly once',()=>{
 for(const [seed] of cases.slice(1))for(const hero of ['Oracle','Elixir']){
  const {reward}=stress(seed,hero)
  const copy=structuredClone(reward)
  for(const team of p.teams(reward)){
   const {runs}=rewardEntries(reward,team)
   for(const [id,run] of Object.entries(runs)){
    const slot=id[1],decision=id[0]==='+'?{kind:'II',key:slot}:
     {kind:'NEW',key:'ABC'[prize.owner(slot)],replace:slot}
    const entry=p.next(p.commitReward(reward,team,decision))
    assert.deepEqual(entry.run,run)
    assert.equal(p.commitReward(entry,team,decision),entry)
    const memory=new Map(),storage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}
    assert(p.writeSave(storage,entry))
    const turn=action(context(run),run.s,'end').after
    const saved=p.saveTurn(entry,{...run,s:turn})
    assert(p.writeSave(storage,saved))
    const restored=p.readSave(storage)
    assert.deepEqual(restored.run.s,turn)
    assert.equal(restored.claims.length,1)
    assert.deepEqual(retryRun(restored.run,restored.pool),run)
    delete restored.run.entry
    assert.deepEqual(retryRun(restored.run,restored.pool),run)
    memory.set(p.checkpoint,'{bad')
    memory.set(p.checkpoint+':backup','{}')
    const safe=p.readSave(storage)
    assert.deepEqual(safe.run,run)
    assert.deepEqual(safe.pool,entry.pool)
    assert.equal(safe.claims.length,1)
   }
  }
  assert.deepEqual(reward,copy)
 }
})

test('Study counts paired trials, losses and intact teams without multiplying reserve rescues',()=>{
 const empty=injuryStudy({first:1001,count:4})
 assert.deepEqual(empty.opening,{loss:3,draw:0,intact:1,one:0,two:0})
 assert.equal(empty.attempts,0)
 const result=injuryStudy({first:1027,count:2})
 // Each original and substitute reward runs once, plus one fee control per survivor upgrade.
 assert.equal(result.attempts,(17+11+6)+(17+12+11+3))
 assert.deepEqual(result.opening,{loss:0,draw:0,intact:0,one:1,two:1})
 for(const [name,group] of Object.entries(result.groups)){
  assert.equal(group.substitute.n,6)
  assert.equal(group.waiveFee.n,name==='one'?6:3)
  assert.equal(group.swapOriginal.n,8)
  assert.equal(group.swapWithElixir.n,name==='one'?5:11)
  assert.equal(Object.values(result.byDeal[name]).reduce((a,b)=>a+b),1)
  for(const row of Object.values(group)){
   assert.equal(row.gained-row.lost,row.winsB-row.winsA)
   assert(row.intactA<=row.winsA&&row.intactB<=row.winsB)
  }
 }
 for(const slot of Object.values(result.slots))assert.equal(slot.n,2)
 assert.equal(injuryStudy({first:1027,count:1,strategy:'plan'}).slots.g.gained,1)
})

test('Nine missed deals have legal winning lines with a different opening, same reward and no reroll',()=>{
 // Retrospective witnesses only. Raw g is the Zastupovanie slot after the swap.
 const witnesses=[[1096,'uv',9],[1233,'up',11],[1377,'dh',11],[1483,'vp',12],
  [1660,'ha',11],[1769,'hu',9],[1798,'ug',8],[1824,'gh',9],[1970,'dr',12]]
 for(const [seed,opening,turn] of witnesses){
  const {reward}=stress(seed)
  const {runs}=rewardEntries(reward,0)
  for(const candidate of Object.values(runs))assert.notEqual(fight(candidate,'plan').result,'win')
  let state=p.next(p.commitReward(reward,0,{kind:'NEW',key:'A',replace:'g'}))
  assert.deepEqual(state.run,runs['*g'])
  const ctx=context(state.run)
  assert.equal(ctx.a.active('g'),'A')
  function apply(key,aim=0){
   const step=action(ctx,state.run.s,key,aim)
   assert(step)
   state=p.saveTurn(state,{...state.run,s:step.after})
   assert(p.ready(state))
   assert.equal(state.claims.length,1)
  }
  for(const key of opening)apply(key)
  apply('end')
  assert.equal(state.run.s.turn,2)
  const rest=fight(state.run,'plan')
  for(const [key,aim] of rest.moves)apply(key,aim)
  assert.equal(state.phase,'04b')
  assert.deepEqual(state.run.s,rest.s)
  assert.equal(rest.s.turn,turn)
  assert.equal(rest.result,'win')
 }
})

test('Stress mode stays on Hydra and cannot create rewards from a loss',()=>{
 assert.equal(stress(1001).reward,null)
 assert.throws(()=>afterHydra(1,'Unknown'))
 const {parties:[{runs}]}=injuryCases(1027)
 assert.throws(()=>fight(runs['+a'],'firstTwo'))
 assert.throws(()=>withoutFee(stress(1028).hydra,runs['+a']))
 for(const options of [{strategy:'firstTwo'},{count:0},{first:-1},{first:0xffffffff,count:2}])
  assert.throws(()=>injuryStudy(options))
})
