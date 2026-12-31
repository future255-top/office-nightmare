import test from 'node:test'
import assert from 'node:assert/strict'
import {action,cards,context,retryRun,outcome} from '../../v2/live/combat.mjs'
import {timeline} from '../../v2/live/encounter.mjs'
import {handTap,ultiTap} from '../../v2/live/input.mjs'
import {visibleState} from '../../v2/live/presentation.mjs'
import {healthFrame} from '../../v2/live/health.mjs'
import {attackDetails,attackHeader,phaseNotice} from '../../v2/live/forecast.mjs'
import {testKeeper,beforeKeeperDraw} from '../../v2/live/replay.mjs'
import * as p from '../../v2/campaign/path.mjs'
import {afterHydra} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'
import {keeperAnnouncement} from './k15-rules.mjs'
import {profile} from './k161-keeper.mjs'
cards()

function play(seed,prize,line){
 const run=rewardEntries(afterHydra(seed).reward,0).runs[prize],ctx=context(run)
 for(const move of line.split(' ')){
  const [key,aim=0]=move.split('_')
  run.s=action(ctx,run.s,key,+aim).after
 }
 return {run,ctx}
}
const setup='a g end u !0 end g a end u v w end u'
const notice='Útok +3 od ďalšieho ťahu'
const legacy='office-nightmares:14:campaign'
const mirror=p.checkpoint+':backup'
const read=slots=>p.readSave({getItem:k=>JSON.stringify(slots[k]??null),setItem:()=>assert.fail('write on load')})

test('Both sides of the threshold keep the announced force for each move, including the signer bonus',()=>{
 // Each pair reaches the same incoming attack, then starts the new turn
 // at exactly 69 / 68 HP. These are real turns from the original party.
 const pairs=[
  [1,'+w','h a w end u !0 end w a h end u h',69,[0,15,0],9],
  [3,'*r','u h end r !0 end u a v_1 end r d v_1',68,[0,15,0],12],
  [24,'+d','u a v end h !0 end g u end a v p w end u g',69,[5,5,5],8],
  [6,'*a',setup+' a',68,[5,5,5],11],
  [3,'+v','u h end v_1 d !1 end u a d',69,[16,8,8],15],
  [3,'*u','u h end v_1 d !1 end a u d',68,[16,8,8],18]
 ]
 for(const [seed,prize,line,hp,forces,base] of pairs){
  const {run,ctx}=play(seed,prize,line),s=run.s
  assert(s.before>68&&!s.late)
  const raw=action(ctx,s,'end'),fx=timeline(raw),next=fx.after
  assert.deepEqual(fx.strike.forces,forces)
  assert.deepEqual([next.before,next.boss,next.base,next.late],[hp,hp,base,hp===68])
  assert.equal(fx.phaseAt!=null,next.late)
  assert.equal(visibleState({s:next},fx,fx.turn-.001).state.late,false)
  assert.equal(visibleState({s:next},fx,fx.turn).state.late,next.late)
  assert.deepEqual(visibleState({s:next},fx,fx.until).state,next)
  assert.equal(phaseNotice(ctx.a,next),'')
  const reduced=timeline(raw,true)
  assert.equal(reduced.phaseAt,undefined)
  assert.deepEqual(reduced.after,next)
  const saved=p.migrate({...run,s:next})
  const restored=read({[p.checkpoint]:saved})
  assert(p.ready(restored))
  assert.deepEqual(restored,saved)
  if(next.late)assert.equal(timeline(action(ctx,restored.run.s,'end')).phaseAt,undefined)
 }
})

test('Deal 6 shows the notice on the second hit, with the original overtime amount until the turn ends',()=>{
 const {run,ctx}=play(6,'*a',setup)
 const fx=timeline(action(ctx,run.s,'a'))
 assert.deepEqual(fx.hits.map(h=>h.hp),[69,68])
 assert.equal(fx.phaseAt,undefined)
 for(const [t,hp,expected] of [[0,82,''],[fx.at,69,''],[fx.echo-.001,69,''],[fx.echo,68,notice]]){
  const view=visibleState({s:fx.after},fx,t)
  assert.equal(view.hp,hp)
  assert.equal(phaseNotice(ctx.a,view.state,view.hp),expected)
 }
 // The second hit has landed but the health counter is still moving.
 for(const span of [0,.04,.13,.14,.24,.46]){
  const t=fx.tempo.sample(fx.tempo.real(fx.echo)+span)
  const pulse=healthFrame(fx,t)
  const shown=Math.round(pulse?.[3]?.value??68)
  assert.equal(phaseNotice(ctx.a,fx.after,68,pulse),shown===69?'':notice)
 }
 assert.deepEqual(attackHeader(ctx.a,fx.after),['Nadčas','5 → všetci'])
 assert.deepEqual(attackDetails(ctx,fx.after),['Strata HP teraz · '+notice,'Aegis −5 · Chronos −5 · Ember −5'])
 const reply=timeline(action(ctx,fx.after,'end'))
 assert.deepEqual(reply.after.life,[18,12,20])
 assert.deepEqual(attackHeader(ctx.a,reply.after),['Posledný podpis','11 + 8 Ember'])
 assert.equal(attackDetails(ctx,reply.after)[0],'Strata HP · bonus +3 už započítaný')
 assert.deepEqual(action(ctx,reply.after,'end').strike.forces,[11,11,19])
})

test('Burn before a hit and returns after it can trigger exactly one transition',()=>{
 for(const [seed,prize,line,effects,base] of [
  [1,'*u','h a p end u !0 end a h v_1 end u d v_1',[5,0,0],12],
  [18,'+v','h g end u !0 end g a p end u v_1 d end a g p',[0,12,0],11],
  [37,'+a','u a d end a h w end !0 p d',[5,8,8],18]
 ]){
  const {run,ctx}=play(seed,prize,line)
  assert(run.s.boss>68)
  const fx=timeline(action(ctx,run.s,'end'))
  const {tick,echo,reflected}=fx.strike
  assert.deepEqual([tick,echo,reflected],effects)
  assert.deepEqual(fx.strike.forces,ctx.a.intent(run.s).forces)
  assert(fx.after.boss<=68&&fx.after.late)
  assert.equal(fx.after.base,base)
  assert(fx.phaseAt>=fx.back&&fx.until>fx.phaseAt)
  assert.equal(timeline(action(ctx,fx.after,'end')).phaseAt,undefined)
 }
})

test('The notice overlaps the boss target and must never spend a selected card or ultimate',()=>{
 const {run,ctx}=play(1,'+d','a p h end u d w end a p h end u')
 assert.equal(run.s.boss,68)
 const ui={run,ctx,key:'d',ult:null,next:null}
 const casts=[]
 const cast=k=>casts.push(k)
 handTap(ui,undefined,1250,106,cast)
 assert.equal(ui.key,'d')
 ui.fx={before:run.s}
 handTap(ui,undefined,1250,106,cast)
 assert.equal(ui.next,null)
 ui.fx=null
 handTap(ui,undefined,837,231,cast)
 ui.key=null
 ui.ult=1
 ultiTap(ui,1250,106,cast)
 assert.deepEqual(casts,['d'])
 ultiTap(ui,837,231,cast)
 assert.deepEqual(casts,['d','!1'])
})

test('A stale or missing phase cache is repaired without dealing, changing targets or charging again',()=>{
 const {run,ctx}=play(6,'*a',setup+' a')
 for(const s of [run.s,action(ctx,run.s,'end').after]){
  const clean=p.migrate({...run,s})
  for(const cache of [{late:!s.late,base:s.base+(s.late?-3:3)},{late:undefined,base:undefined},{base:null}]){
   const damaged=structuredClone(clean)
   Object.assign(damaged.run.s,cache)
   Object.assign(damaged.run.entry,{late:true,base:18})
   const original=structuredClone(damaged)
   assert(!p.ready(damaged))
   assert(!p.writeSave({setItem:()=>assert.fail('bad write')},damaged))
   const corrected=read({[p.checkpoint]:damaged})
   assert.deepEqual(corrected,clean)
   assert.deepEqual(read({[legacy]:damaged.run}),clean)
   assert.deepEqual(p.migrate(damaged.run),clean)
   assert.deepEqual(damaged,original)
   assert.deepEqual(retryRun(corrected.run).s,clean.run.entry)
   assert.deepEqual(action(ctx,corrected.run.s,'end').after,action(ctx,s,'end').after)
  }
 }
})

test('Old snapshots need an unambiguous phase or a valid recovery copy',()=>{
 const {run,ctx}=play(6,'*a',setup+' a')
 const clean=p.migrate(run),copy=p.migrate({...run,s:action(ctx,run.s,'end').after})
 for(const good of [clean,copy]){
  const old=structuredClone(good)
  delete old.run.s.before
  for(const field of ['late','base']){
   const partial=structuredClone(old)
   delete partial.run.s[field]
   assert.deepEqual(read({[p.checkpoint]:partial}),old)
  }
 }
 for(const patch of [{before:null,late:null,base:null},{before:null,late:true,base:9},
  {before:67},{before:137},{before:'92'},{turn:0},{t:2}]){
  const invalid=structuredClone(clean)
  Object.assign(invalid.run.s,patch)
  assert.equal(read({[p.checkpoint]:invalid}),null)
  for(const backup of [mirror,p.safeCheckpoint])
   assert.deepEqual(read({[p.checkpoint]:invalid,[backup]:copy}),copy)
 }
})

test('Lethal fire, loss and draw 47 cannot start phase II or display a pending bonus',()=>{
 const {run,ctx}=play(6,'*a',setup+' a')
 for(const [patch,result] of [[{boss:4,burn:1,fire:[4]},'win'],[{life:[1,0,0]},'loss']]){
  const s={...run.s,...patch}
  const fx=timeline(action(ctx,s,'end'))
  if(result==='win')assert.equal(phaseNotice(ctx.a,s),'')
  assert.equal(outcome(fx.after),result)
  assert.equal(fx.phaseAt,undefined)
  assert.equal(phaseNotice(ctx.a,fx.after),'')
 }
 const last=testKeeper(0),team=context(last)
 for(const move of beforeKeeperDraw)last.s=action(team,last.s,move).after
 const fx=timeline(action(team,last.s,'end'))
 assert.equal(outcome(fx.after),'draw')
 assert.equal(fx.phaseAt,undefined)
 const saved=p.migrate(last)
 saved.run.s=fx.after
 Object.assign(saved.run.entry,{late:true,base:18})
 const retry=read({[p.checkpoint]:saved})
 assert.equal(retry.retry,'draw')
 assert.deepEqual(retry.run.s,testKeeper(0).s)
})

test('Earlier simulated profiles retain their own health and attack values',()=>{
 const old=profile(1,112)
 assert.deepEqual(keeperAnnouncement(57,0,old),{late:false,base:18})
 assert.deepEqual(keeperAnnouncement(56,2,old),{late:true,base:16})
})
