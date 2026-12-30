import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cards,context,action,dealt,finish,advance,lineups,byKey,prize} from '../live/combat.mjs'
import {timeline} from '../live/encounter.mjs'
import {visibleState} from '../live/presentation.mjs'
import {testHydra,hydraSteps,rewardForTest,keeperSteps} from '../live/replay.mjs'
import {trial,practices} from '../live/practice.mjs'
import {motion} from '../live/party.mjs'
import {launchPoint} from '../live/space.mjs'
cards()
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' != '+y)
function verify(raw){
 const saved=JSON.stringify(raw)
 const fx=timeline(raw),{tempo}=fx,end=tempo.seconds,run={s:fx.after}
 assert.equal(end,2*fx.until)
 assert.equal(tempo.sample(0),0)
 assert.equal(tempo.sample(end),fx.until)
 assert.equal(tempo.sample(end+3),fx.until)
 for(const point of [fx.at,fx.duration,fx.killAt,fx.phaseAt].filter(t=>t!=null)){
  near(tempo.real(point),point*2)
  near(tempo.sample(point*2),point)
 }
 if(!fx.lethal){
  // The actual contact is full speed on both sides, not half speed.
  near(tempo.sample(fx.at*2-.016),fx.at-.016)
  near(tempo.sample(fx.at*2+.016),fx.at+.016)
 }
 for(const hit of fx.hits){
  const at=tempo.real(hit.at)
  const before=visibleState(run,fx,tempo.sample(at-.0001))
  const after=visibleState(run,fx,tempo.sample(at))
  if(hit.lost)assert(before.hp>after.hp)
  assert.equal(after.hp,hit.hp)
 }
 let last=-1,changed=false
 for(let n=0;n<128;n++){
  const t=end*n/128,u=tempo.sample(t)
  near(tempo.real(u),t)
  assert(u>last)
  last=u
  if(Math.abs(u-t/2)>.01)changed=true
 }
 assert(changed)
 assert.equal(visibleState(run,fx,tempo.sample(end)).hp,run.s.boss)
 assert.equal(timeline(raw,true).tempo.seconds,.14)
 assert.equal(JSON.stringify(raw),saved)
 return fx
}
test('Both ranks, every passive trigger and all four ultimates keep contact speed at twice the duration',()=>{
 const durations=[]
 for(const [h,spells] of practices.entries())for(const k of [...spells,'passive','ult']){
  for(const n of spells.includes(k)?[1,2]:[1]){
   const {run,slot}=trial(h,k,n)
   const raw=action(context(run),run.s,slot,1)
   const fx=verify(raw)
   if(k==='ult')durations.push(fx.tempo.seconds)
  }
 }
 assert.deepEqual(durations,[7.08,6.4,7.46,7.912])
})
test('All six boss responses, the transformation and both defeats use a single presentation clock',()=>{
 let run=testHydra(),phases=0
 const seen=new Set(),fall=[]
 for(const seq of [hydraSteps,keeperSteps]){
  if(seq===keeperSteps)run=rewardForTest(run)
  const ctx=context(run)
  for(const op of seq){
   const fx=verify(action(ctx,run.s,op))
   if(fx.strike)seen.add(run.s.b+':'+run.s.t)
   if(fx.phaseAt!=null){near(fx.tempo.seconds-fx.tempo.real(fx.phaseAt),3.24);phases++}
   if(fx.killAt!=null)fall.push(fx.tempo.seconds-fx.tempo.real(fx.killAt))
   run.s=fx.after
  }
  assert.equal(run.s.boss,0)
 }
 assert.equal(phases,1)
 assert.equal(seen.size,6)
 assert.equal(fall.length,2)
 near(fall[0],7.5);near(fall[1],5.72)
})
test('Every eligible recipient and card can advance straight to Keeper. One claim survives a round trip',()=>{
 for(const unlock of [false,true])for(let mask=1;mask<8;mask++){
  const run=dealt(123,unlock?'Elixir':null)
  run.s.life=[26,23,9].map((x,i)=>mask&(1<<i)?x:0)
  run.s.boss=0
  const r=finish(run).reward
  assert(!r.choosing)
  const legal=lineups(r)
  const ids=new Set(legal.flatMap(team=>prize.active({team})))
  assert.deepEqual(new Set(prize.recipients(r)),ids)
  const pages=prize.pages(r)
  assert.equal(pages.length,ids.size)
  assert.equal(new Set(pages.flat()).size,4*ids.size)
  for(const h of ids){
   const filtered=prize.act(r,'filter',h)
   assert(prize.pages(filtered).flat().every(k=>prize.owner(k)===h))
  }
  for(const [page,list] of pages.entries())for(const key of list){
   let choice=prize.act({...r,page},'select',key)
   assert.deepEqual(prize.pages(choice),pages)
   assert(legal.includes(choice.team))
   assert(prize.active(choice).includes(prize.owner(key)))
   if(mask===7)assert.equal(choice.team,prize.owner(key)===3?3:0)
   if(!byKey.get(key).starter){
    choice=prize.act(choice,'replace')
    choice=prize.act(choice,'remove',prize.candidates(choice).find(c=>!c.locked).key)
   }
   const paid=prize.act(choice,'confirm')
   assert.equal(prize.act(paid,'confirm'),paid)
   const next=advance(finish(JSON.parse(JSON.stringify({...run,reward:paid}))))
   assert.deepEqual(next.entry,next.s)
   const {a}=context(next)
   assert.equal(a.deck.length,9)
   assert(a.deck.some(k=>a.active(k)===key&&a.up(k)===byKey.get(key).starter))
   assert(next.s.life.every((hp,i)=>hp>0&&hp<=a.life[i]))
  }
 }
})
test('A legacy campaign in the old picker resumes on rewards without charging twice or changing a committed deck',()=>{
 const r=dealt(73,'Elixir')
 r.s.life=[0,24,16];r.s.boss=0
 r.reward={...prize.open({seed:73,won:true,hp:r.s.life}),choosing:true,unlocked:true}
 const pending=finish(r).reward
 assert(!pending.choosing);assert.equal(pending.team,1)
 assert.equal(finish(r).reward,pending)
 assert(!prize.recipients(pending).includes(0))
 assert.throws(()=>prize.act(pending,'filter',0))
})
test('The detached projectile continues to sample its original launch instant',()=>{
 const {run,slot}=trial(0,'v')
 const fx=timeline(action(context(run),run.s,slot))
 const release=.139
 let stamp
 const pose=(t,clock)=>{stamp=clock;return motion(fx,t,clock)}
 const origin=launchPoint(fx,release,9+fx.tempo.real(release),release,pose)
 for(const now of [.25,.39,.61]){
  const current=launchPoint(fx,now,9+fx.tempo.real(now),release,pose)
  current.forEach((v,i)=>near(v,origin[i]))
  near(stamp,9+fx.tempo.real(release))
 }
})
