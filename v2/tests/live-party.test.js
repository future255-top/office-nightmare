import {test} from 'node:test'
import assert from 'node:assert/strict'
import {action,cards,dealt,finish,context,lineups,chooseTeam,advance,prize,selectionTarget} from '../live/combat.mjs'
import {formation} from '../live/cues.mjs'
import {trial,practices} from '../live/practice.mjs'
import {tracks,visibleState} from '../live/presentation.mjs'
import {handTap,ultiTap} from '../live/input.mjs'
import {snapshot} from '../../docs/simulations/k25-hand.mjs'
cards()
function fixture(...args){
 const z=trial(...args)
 const ctx=context(z.run)
 return {...z,ctx,s:z.run.s}
}

test('All 40 isolated choices show the requested hero, rank and target without consuming the hand',()=>{
 const campaign=dealt(915,'Elixir')
 const stored=JSON.stringify(campaign)
 let count=0
 for(const [h,spells] of practices.entries())for(const k of [...spells,'passive','ult']){
  for(const n of spells.includes(k)?[1,2]:[1]){
   const z=fixture(h,k,n)
   const saved=JSON.stringify(z.run)
   const {slot,ctx,s}=z
   assert(z.run.training&&s.charge===6)
   const fx=action(ctx,s,slot,1)
   assert.equal(fx.hero,h)
   assert.equal(fx.rank,n)
   if(spells.includes(k))assert.equal(fx.id,k)
   assert(['ally','team','boss'].includes(selectionTarget(z)))
   assert.equal(JSON.stringify(z.run),saved)
   assert.equal(visibleState({s:fx.after},fx,fx.duration).state,fx.after)
   count++
  }
 }
 assert.equal(count,40)
 assert.equal(JSON.stringify(campaign),stored)
})

test('All positions map to the real unit even when Elixir replaces the first or second slot',()=>{
 for(const team of [1,2,3]){
  const z=fixture(3,'l',1,false,team)
  const {order}=formation(z.ctx.a.slots)
  for(const [j,x] of [433,816,1232].entries()){
   let target=null
   handTap({...z},undefined,x,402,(key,i)=>{target=i})
   assert.equal(target,order[j])
   const y=fixture(3,'ult',1,false,team)
   let presses=0
   ultiTap(y,860,212,()=>presses++)
   assert.equal(presses,0)
   ultiTap(y,x,409,()=>presses++)
   assert.equal(presses,1)
  }
  const dead=order[1]
  z.s.life[dead]=0
  assert.equal(action(z.ctx,z.s,z.slot,dead),null)
  handTap(z,undefined,816,402,()=>assert.fail('fallen ally'))
 }
})

test('Chronos R2 has one impact, three power levels and the same two-energy cost',()=>{
 for(const team of [0,1,3]){
  for(const [marks,damage] of [[0,14],[1,18],[4,18],[5,22]]){
   const {s,ctx,slot}=fixture(1,'ult',1,false,team)
   s.marks=marks;s.ward=11
   const fx=action(ctx,s,slot)
   assert.equal(fx.raw,damage)
   assert.equal(fx.hits.length,1)
   assert.equal(fx.hits[0].at,2.48)
   assert.equal(s.e-fx.after.e,2)
   assert.equal(fx.after.boss,s.boss-damage+11)
   assert.equal(visibleState({s:fx.after},fx,2.479).hp,s.boss)
   assert.equal(visibleState({s:fx.after},fx,2.48).hp,fx.after.boss)
   assert.equal(action(ctx,fx.after,slot),null)
  }
 }
})

test('Elixir serum finds the current patient after the passive has already fired',()=>{
 for(const team of [1,2,3])for(const i of [0,1,2]){
  const {ctx,s,slot}=fixture(3,'x',1,false,team)
  s.mended=(i+1)%3;s.recover[s.mended]=1
  s.life=ctx.a.life.map((hp,j)=>j===i?hp-5:hp)
  const f=action(ctx,s,slot)
  assert.equal(f.patient,i)
  assert.equal(f.delta[i],2)
  assert.deepEqual(f.after.recover,s.recover)
  assert.equal(visibleState({s:f.after},f,.45).state.life[i],s.life[i])
  assert.equal(visibleState({s:f.after},f,.7).state.life[i],s.life[i]+2)
  assert.equal(tracks(f)[0].key,'cast-x-1'+['-heal0','-heal1',''][f.pos[i]])
 }
})

test('Burn can finish combat before a counterattack or a delayed dose',()=>{
 const {s,ctx}=fixture(3,'E')
 s.boss=1;s.fire=[4];s.burn=1;s.recover[0]=4
 const end=action(ctx,s,'end')
 assert(end.lethal)
 assert.deepEqual(end.after.life,s.life)
 assert.deepEqual(end.gains,[0,0,0])
 assert.equal(visibleState({s:end.after},end,end.duration).state,end.after)
})

test('Knockouts remove cards at impact without revealing the next hand during a counter',()=>{
 const run=dealt(2),ctx=context(run)
 let s=action(ctx,run.s,'end').after
 s=action(ctx,s,'v',1).after
 s=action(ctx,s,'p').after
 s.life=[6,32,8]
 const original=structuredClone(s)
 const fx=action(ctx,s,'end')
 const at=t=>visibleState({s:fx.after},fx,t).state
 assert(fx.back>fx.impact)
 assert.deepEqual(at(fx.impact-.001),original)
 for(const t of [fx.impact,fx.back-.001,fx.back,fx.turn-.001]){
  const state=at(t)
  assert.deepEqual(state.life,[0,32,0])
  snapshot(ctx.a,state)
  for(const z of ['hand','pile','discard'])
   assert.deepEqual(state[z],original[z].filter(k=>ctx.a.owner(k)===1))
 }
 assert.deepEqual(at(fx.turn).hand,fx.after.hand)
 assert.deepEqual(s,original)
 const expected=structuredClone(s)
 ctx.advance(expected,[])
 assert.deepEqual(fx.after,expected)
})

test('Keeper knockout with an exchanged dose never leaves a dead owner in the HUD',()=>{
 const ctx=context({team:3,prize:'*t'})
 let s=ctx.begin(1)
 for(let i=0;i<5;i++)s=action(ctx,s,'end').after
 s=action(ctx,s,'v',0).after
 const dose=action(ctx,s,'t',2)
 assert.equal(dose.id,'E')
 const fx=action(ctx,dose.after,'end')
 assert.deepEqual(fx.after.life,[2,7,0])
 assert.deepEqual(fx.gains,[0,0,0])
 assert(fx.before.recover[2]>0)
 for(const [,state] of fx.events)snapshot(ctx.a,state)
})

test('Saving the choice of Elixir and a new card preserves the real Keeper line-up on retry',()=>{
 for(const team of [1,2,3]){
  const run=dealt(446,'Elixir')
  run.s.boss=0
  finish(run)
  const pending=JSON.parse(JSON.stringify(run))
  assert(!pending.reward.choosing&&pending.reward.options)
  assert.deepEqual(lineups(pending.reward),[0,1,2,3])
  let r=prize.act(chooseTeam(pending.reward,team),'filter',3)
  r=prize.act(prize.act(r,'select','E'),'replace')
  const k=prize.candidates(r).find(v=>!v.locked).key
  pending.reward=prize.act(prize.act(r,'remove',k),'confirm')
  const game=JSON.parse(JSON.stringify(advance(pending)))
  const ctx=context(game)
  assert.equal(ctx.a.active(k),'E')
  assert.equal(ctx.a.slots[ctx.a.owner(k)],3)
  assert.equal(ctx.a.up(k),false)
  assert.deepEqual(game.entry,game.s)
  assert.deepEqual(ctx.a.slots,prize.active(pending.reward))
 }
 const old=dealt(446)
 old.s.boss=0;finish(old)
 assert.deepEqual(lineups(old.reward),[0])
 assert.throws(()=>chooseTeam(old.reward,3))
})

for(const reflected of [false,true]){
 test('Tlak termínu keeps the spent shield off the HUD '+(reflected?'through reflection':'at a simultaneous hit'),()=>{
  const ctx=context({team:3,prize:'+a'})
  const s=ctx.begin(1)
  const target=ctx.a.intent(s).target[0]
  s.sh=[8,8,8]
  if(reflected)s.sh[target]=16
  s.reflect=reflected
  const saved=structuredClone(s),fx=action(ctx,s,'end')
  const at=t=>visibleState({s:fx.after},fx,t).state
  assert.equal(fx.strike.force,15)
  assert.equal(fx.strike.reflected,reflected?7:0)
  assert.equal(fx.loss[target],reflected?0:7)
  assert.equal(fx.back>fx.impact,reflected)
  assert.deepEqual(at(fx.impact-.001).sh,saved.sh)
  const left=saved.sh.map((n,i)=>i===target?(reflected?1:0):n)
  for(const t of [fx.impact,fx.back,fx.turn-.001])assert.deepEqual(at(t).sh,left)
  assert.deepEqual(at(fx.turn).sh,[0,0,0])
  assert.deepEqual(at(fx.release).sh,fx.after.sh)
  assert.deepEqual(s,saved)
  const expected=structuredClone(s)
  ctx.advance(expected,[])
  assert.deepEqual(fx.after,expected)
 })
}

test('A final signature clears the next-turn loan notice when the last hero falls',()=>{
 const {s,ctx,slot}=fixture(1,'r',1,false,1)
 Object.assign(s,{life:[0,6,0],target:[1],signer:1,t:2,base:11,late:true,boss:24})
 for(const zone of ['hand','pile','discard'])s[zone]=s[zone].filter(k=>ctx.a.owner(k)===1)
 const paid=action(ctx,s,slot).after
 const fx=action(ctx,paid,'end')
 assert.equal(fx.strike.special,'signature')
 assert.deepEqual(fx.after.life,[0,0,0])
 assert.equal(visibleState({s:fx.after},fx,fx.impact-.001).state.loan,1)
 assert.equal(visibleState({s:fx.after},fx,fx.impact).state.loan,0)
 assert.equal(visibleState({s:fx.after},fx,fx.duration).state.loan,fx.after.loan)
 assert.equal(paid.loan,1)
})
