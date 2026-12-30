import test from 'node:test'
import assert from 'node:assert/strict'
import {dealt,context,cards,action,byKey} from '../live/combat.mjs'
import {trial,practices} from '../live/practice.mjs'
import {timeline} from '../live/encounter.mjs'
import {visibleState} from '../live/presentation.mjs'
import {healthFrame} from '../live/health.mjs'
import {explain} from '../live/guide.mjs'
import {handTap} from '../live/input.mjs'
import {remaining,prepareIdle} from '../live/idle-preparation.mjs'
cards()
test('Descriptions follow equipped cards in both tiers and do not resolve any action',()=>{
 const seen=new Set()
 for(const rank of [1,2])for(const [hero,list] of practices.entries())for(const id of list){
  const {run,slot}=trial(hero,id,rank)
  const ctx=context(run),before=JSON.stringify(run)
  const info=explain({run,ctx,key:slot})
  assert.equal(info.name,byKey.get(id).name+(rank===2?' II':''))
  assert.equal(info.cost,ctx.a.cost(slot))
  assert.ok(info.lines.length>=3&&info.lines.length<=5)
  assert.ok(!info.lines.join(' ').match(/NaN|undefined/))
  assert.equal(JSON.stringify(run),before)
  seen.add(info.name)
 }
 assert.equal(seen.size,32)
})
test('Hot serum bonus and the chrono echo reflect the current conditions',()=>{
 for(const fire of [true,false]){
  const {run,slot}=trial(3,'x',1,fire),ctx=context(run)
  const tip=explain({run,ctx,key:slot}),fx=action(ctx,run.s,slot)
  assert.equal(run.s.boss-fx.after.boss,fire?16:6)
  assert.match(tip.lines.join(' '),fire?/Boss horí/:/doplníš 2 HP/)
 }
 const {run,slot}=trial(1,'B'),ctx=context(run)
 assert.match(explain({run,ctx,key:slot}).lines.join(' '),/\+5/)
 run.s.watchTurn--
 assert.match(explain({run,ctx,key:slot}).lines.join(' '),/\+0/)
})
test('Cover forecast accounts for the energy payment and taps on the guide never hit an ally',()=>{
 const {run,slot}=trial(2,'C'),ctx=context(run)
 const ui={run,ctx,ult:null,fx:null,key:slot}
 Object.assign(run.s,{e:1,t:1,target:[1]})
 assert.equal(ctx.a.intent(run.s).target.length,1)
 assert.equal(explain(ui).lines.at(-1),'Štít sa aktivuje.')
 assert.equal(action(ctx,run.s,slot,2).after.sh[2],4)
 assert(handTap(ui,undefined,1370,358,assert.fail))
 assert.equal(ui.key,slot)
 run.s.e=2
 assert.equal(explain(ui).lines.at(-1),'Teraz bez štítu.')
 assert.equal(action(ctx,run.s,slot,2).after.sh[2],0)
})
test('Detonation includes the live fire passive only once and keeps the final-energy hit separate',()=>{
 const {run,slot}=trial(1,'u'),ctx=context(run)
 const ui={run,ctx,key:slot}
 Object.assign(run.s,{e:2,fire:[4,4],burn:2})
 for(const ignited of [false,true]){
  run.s.ignited=ignited
  const n=ignited?8:9
  assert.equal(explain(ui).lines[3],'Oheň spolu za '+n+'.')
  assert.match(explain(ui).lines[4],/\+1/)
  assert.equal(run.s.boss-action(ctx,run.s,slot).after.boss,10+n+1)
 }
})
test('An unaffordable card can be read but cannot be queued or played',()=>{
 const run=dealt(),ctx=context(run)
 run.s.e=0
 const ui={run,ctx,ult:null,fx:null}
 handTap(ui,run.s.hand[0],0,0,assert.fail)
 assert.equal(ui.key,null)
 assert.equal(explain(ui).prompt,'Chýba energia')
 assert.equal(handTap(ui,undefined,812,244,assert.fail),false)
 assert.equal(run.s.e,0)
})
test('Boss HP animates only at contact, can be sampled twice, respects shields and reduced motion',()=>{
 const run=dealt(),ctx=context(run)
 run.s.ward=5
 const fx=timeline(action(ctx,run.s,'a'))
 const before=JSON.stringify(fx.after)
 assert.equal(healthFrame(fx,fx.at-.001),null)
 const at=fx.at+.1,bar=healthFrame(fx,at)[3]
 assert.ok(bar.value>77&&bar.value<80)
 assert.equal(visibleState({s:fx.after},fx,at).hp,77)
 assert.equal(healthFrame(fx,at,true),null)
 assert.deepEqual(healthFrame(fx,at)[3],bar)
 assert.equal(healthFrame(fx,fx.until),null)
 assert.equal(before,JSON.stringify(fx.after))
 run.s.ward=11
 const block=timeline(action(ctx,run.s,'a'))
 assert.equal(healthFrame(block,block.at+.09),null)
})
test('Targets take damage together, healing animates in the opposite direction',()=>{
 const run=dealt(),ctx=context(run)
 run.s.t=1;run.s.target=[0,1,2];run.s.base=5
 const fx=timeline(action(ctx,run.s,'end'))
 const hit=healthFrame(fx,fx.impact+.075)
 for(const i of [0,1,2])assert(hit[i].from>hit[i].value&&hit[i].value>hit[i].to)
 const care=trial(3,'t'),aid=timeline(action(context(care.run),care.run.s,care.slot,0))
 const heal=healthFrame(aid,aid.at+.03)
 for(const i of [0,1,2])assert(heal[i].to>heal[i].value&&heal[i].value>heal[i].from)
})
test('Consecutive hits reach the next starting value without jumping back',()=>{
 const fx={before:{life:[1,1,1],boss:23},duration:2,hits:[{at:.4,hp:18},{at:.52,hp:16},{at:.73,hp:0}]}
 let prior=23
 for(let i=40;i<=120;i++){
  const n=healthFrame(fx,i/100)?.[3]?.value??0
  assert.ok(n<=prior&&n>=0);prior=n
 }
 assert.equal(prior,0)
})
test('Idle preparation uses a private deck, yields to input and cancels cleanly',()=>{
 const run=dealt(),snapshot=JSON.stringify(run),c=context(run)
 const {keys,sample}=remaining(run,new Set(['!1','a']))
 assert(!keys.includes('!1')&&!keys.includes('a'))
 assert.equal(keys.length,c.a.deck.length+1)
 for(const k of keys)assert(action(c,sample.s,k),k)
 let job,ready=false
 const host={requestIdleCallback(fn){job=fn;return 1},cancelIdleCallback(){job=null}}
 const used=[]
 const stop=prepareIdle(host,()=>ready,keys,key=>used.push(key))
 job({timeRemaining:()=>10});ready=true
 job({timeRemaining:()=>1});assert.equal(used.length,0)
 job({timeRemaining:()=>10});assert.equal(used.length,1)
 stop();assert.equal(job,null);assert.equal(JSON.stringify(run),snapshot)
})
