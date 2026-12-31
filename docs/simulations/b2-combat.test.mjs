// Compare the offline card parameters with real v21 actions. No client input
// or persistent saves. Additional cards use the existing lab switch for II.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {card as campaignCard} from '../../v2/campaign/catalog.mjs'
import {context,action} from '../../v2/live/combat.mjs'
import {cardRecord} from './b2-card-audit.mjs'

function trial(key,tier,seed){
 const card=campaignCard(key)
 const model=cardRecord(card.id,tier)
 assert.equal(model.key,key)
 assert.equal(model.value,tier==='II'?card.upgraded:card.value)
 const slot=({A:'v',B:'u',C:'w',E:'l'})[key]??key
 const swap=slot!==key
 const team=card.heroId==='elixir'?1:0
 const prize=swap?'*'+slot:tier==='II'?'+'+slot:''
 const ctx=context({team,prize,trialII:swap&&tier==='II'})
 const s=ctx.begin(seed)
 assert(s.hand.includes(slot),'Missing '+slot+' in deal '+seed)
 assert.equal(ctx.a.active(slot),key)
 assert.equal(ctx.a.up(slot),tier==='II')
 const play=(aim=0)=>action(ctx,s,slot,aim).after
 return {s,ctx,slot,model,play}
}

for(const tier of ['I','II']){
 test('B2.3 direct hit, ignition, detonation, weakening and reflection '+tier,()=>{
  const hit=trial('a',tier,1)
  assert.equal(hit.s.boss-hit.play().boss,hit.model.value)
  const fire=trial('h',tier,1)
  assert.deepEqual(fire.play().fire,[fire.model.value,fire.model.value])
  const burst=trial('u',tier,4)
  burst.s.fire=[4,5]
  burst.s.burn=2
  burst.s.ignited=true // Ember's once-per-turn passive already spent.
  const after=burst.play()
  assert.equal(burst.s.boss-after.boss,burst.model.value+9)
  assert.deepEqual(after.fire,[])
  const weaken=trial('w',tier,1)
  const {intent}=weaken.ctx.a
  assert.equal(intent(weaken.s).force-intent(weaken.play()).force,weaken.model.value)
  const counter=trial('p',tier,1)
  counter.s.sh[0]=counter.ctx.a.intent(counter.s).forces[0]
  const armed=counter.play()
  assert.equal(counter.s.boss-armed.boss,counter.model.value)
  assert.equal(counter.ctx.a.resolve(armed).echo,4)
 })

 test('B2.3 single, team and redirect shields '+tier,()=>{
  const single=trial('v',tier,4)
  assert.deepEqual(single.play(2).sh,[0,0,single.model.value])
  const team=trial('g',tier,2)
  assert.deepEqual(team.play().sh,Array(3).fill(team.model.value))
  const guard=trial('A',tier,2)
  guard.s.target=[2]
  const after=guard.play()
  assert.deepEqual(after.sh,[guard.model.value,0,0])
  assert.deepEqual(guard.ctx.a.intent(after).target,[0])
 })

 test('B2.3 overflow and scheduled healing '+tier,()=>{
  const heal=trial('l',tier,2)
  heal.s.life[1]=heal.ctx.a.life[1]-3
  const restored=heal.play(1)
  assert.equal(restored.life[1],heal.ctx.a.life[1])
  assert.equal(restored.sh[1],heal.model.value-3)
  const regen=trial('E',tier,2)
  regen.s.life[1]=10
  regen.s.mended=0 // Isolate regeneration from Elixir's passive.
  const after=regen.play(1)
  assert.equal(after.life[1],10+regen.model.value)
  assert.equal(after.recover[1],regen.model.value)
  regen.ctx.advance(after,[])
  assert.equal(after.life[1],10+2*regen.model.value)
 })

 test('B2.3 loan '+tier+' refunds energy once, then charges the team next turn',()=>{
  const {s,ctx,model,play}=trial('r',tier,47)
  const after=play()
  assert.equal(model.effect,'loan')
  assert.equal(after.e,s.e-model.cost+model.value)
  assert.equal(after.loan,model.params.debt)
  assert.equal(after.hand.length,s.hand.length-1)
  assert.equal(action(ctx,after,'r'),null)
  ctx.advance(after,[])
  assert.equal(after.e,4-model.params.debt)
  assert.equal(after.loan,0)
 })

 test('B2.3 bash '+tier+' checks only the caster’s shield and preserves it',()=>{
  for(const target of [0,1]){
   const {s,ctx,model,play}=trial('d',tier,5)
   ctx.cast(s,'v',target)
   const after=play()
   assert.equal(model.effect,'bash')
   assert.equal(s.boss-after.boss,model.value+(target===0?model.params.shieldBonus:0))
   assert.deepEqual(after.sh,s.sh)
  }
 })

 test('B2.3 echo '+tier+' copies only the previous direct hit, before absorption and up to the cap',()=>{
  for(const sequence of ['','p','a','ar']){
   const {s,ctx,model,play}=trial('B',tier,10)
   if(sequence.startsWith('a'))s.ward=8
   for(const k of sequence)ctx.cast(s,k)
   const after=play()
   assert.equal(model.effect,'echo')
   const direct=sequence==='a'?8:sequence==='p'?3:0
   assert.equal(s.boss-after.boss,model.value+Math.min(direct,model.params.echoCap))
  }
 })

 test('B2.3 cover fire '+tier+' checks targets after payment and respects the fire queue cap',()=>{
  for(const energy of [1,2])for(const count of [0,3,4]){
   const {s,ctx,model,play}=trial('C',tier,47)
   // Keeper overtime changes from a single hit to an area hit at zero energy.
   s.t=1
   s.e=energy
   s.fire=Array(count).fill(4)
   s.burn=count
   assert.equal(ctx.a.intent(s).target.length,1)
   const after=play(1)
   assert.equal(model.effect,'coverFire')
   assert.equal(after.boss,s.boss)
   assert.deepEqual(after.fire,[...s.fire,model.value].slice(0,model.params.fireCap))
   assert.deepEqual(after.sh,[0,energy===model.cost?model.params.areaShield:0,0])
  }
 })

 test('B2.3 split healing '+tier+' boosts the selected survivor without reviving or overhealing',()=>{
  const {s,ctx,model,slot,play}=trial('t',tier,2)
  s.life=[10,20,0]
  assert.equal(model.effect,'splitHeal')
  assert.equal(action(ctx,s,slot,2),null)
  assert.deepEqual(play(1).life,[10+model.value,20+model.value+model.params.targetBonus,0])
  s.life[0]=ctx.a.life[0]-1
  assert.deepEqual(play(0).life,[ctx.a.life[0],20+model.value,0])
 })

 test('B2.3 serum '+tier+' heals the lowest living patient or deals extra damage without consuming fire',()=>{
  for(const burning of [false,true]){
   const {s,ctx,model,play}=trial('x',tier,2)
   s.life=[21,16,19]
   if(burning)ctx.cast(s,'h')
   const after=play()
   assert.equal(model.effect,'serum')
   assert.equal(s.boss-after.boss,model.value+(burning?model.params.burnBonus:0))
   assert.deepEqual(after.life,burning?s.life:[21,16+model.params.heal,19])
   assert.deepEqual(after.fire,s.fire)
  }
 })
}
