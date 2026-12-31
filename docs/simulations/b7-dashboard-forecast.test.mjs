import test from 'node:test'
import assert from 'node:assert/strict'
import {inboxLog,winInbox} from './b7-inbox-fixture.mjs'
import {prepareDashboard} from './b7-dashboard-entry.mjs'
import {dashboardEntry,toTurn11,endings} from './b7-dashboard-fixture.mjs'
import {previewDashboard} from './b7-dashboard-preview.mjs'
import {fightRules,replayDashboard,stepDashboardFight,dashboardBattle,stepDashboardCycle} from './b7-dashboard.mjs'
import {forecastDashboard as forecast,compareDashboardTargets as compare} from './b7-dashboard-forecast.mjs'

const opening=(who='Elixir',team=['aegis','chronos','ember'])=>
 dashboardBattle(prepareDashboard(winInbox(inboxLog(who))).start(team,{kind:'heal'}))
const play=(s,...moves)=>moves.reduce((t,m)=>stepDashboardCycle(t,m).state,s)
const end=['end']

test('B7.3c1 · same hand, enemy damage vs HP saved, no change to hand, RNG or history',()=>{
 const s=opening(),before=structuredClone(s)
 const {baseline,choices}=compare(s,'a')
 assert.deepEqual(baseline.team.map(x=>x.hp),[28,32,28])
 assert.deepEqual(choices.map(({forecast:f,hpDelta,bossDamageDelta})=>[f.move[1],hpDelta,bossDamageDelta]),
  [['boss',[0,0,0],6],['filter',[6,0,0],0],['dax',[0,0,0],0]])
 assert.deepEqual([choices[0].forecast.wardAtImpact,choices[0].forecast.ward],[0,4])
 const leak=/^(?:state|heroes|hand|pile|discard|rng|deck|opening|economy)$/
 JSON.stringify({baseline,choices},(k,v)=>{assert.ok(!leak.test(k));return v})
 choices[1].forecast.crystals.filter=8
 baseline.strike.target.pop()
 assert.deepEqual(s,before)
 const later=play(s,['a','filter'])
 assert.throws(()=>forecast(later,['d','filter']),/cieľ/)
 assert.equal(compare(later,'d').choices.length,2)
 assert.deepEqual(compare(s,'h').choices,[])
})

test('B7.3c1 · health at impact stays separate from healing, shields and fire',()=>{
 const s=opening('Hex',['aegis','elixir','hex'])
 const f=forecast(s,['l',0])
 assert.deepEqual([f.team[0].blocked,f.team[0].lost,f.team[0].hp],[7,13,35])
 const next=forecast({...s,regen:{id:'aegis',amount:3}})
 assert.deepEqual([next.team[0].impact,next.team[0].hp],[28,31])
 const fire=forecast(play(opening(),['w']),['h'])
 assert.deepEqual([fire.tick,fire.boss,fire.strike.force],[5,145,17])
 const spread=forecast(play(opening(),end),['g'])
 assert.deepEqual(spread.team.map(h=>[h.blocked,h.lost]),[[6,4],[6,4],[6,4]])
})

test('B7.3c1 · breaking the link prevents repair and avoids the energy penalty',()=>{
 const a=play(opening(),['a','filter'],end)
 const b=forecast(play(a,end),['r'])
 assert.deepEqual(b.restored,{target:'filter',amount:8})
 assert.deepEqual(b.next,{energy:2,loan:1,penalty:1,blockFirstCombo:false})
 const c=forecast(play(a,['u','dax'],end))
 assert.deepEqual([c.interrupted,c.restored,c.ward,c.next.energy],[true,null,0,4])
})

// Controlled states isolate terminal boundaries that the first deal cannot reach.
test('B7.3c1 · direct or burning kill cancels impact, no repair or next cost on defeat',()=>{
 const s=opening()
 s.heroes.boss=s.opening.boss=5
 for(const [move,tick] of [[['a','boss'],0],[['h'],5]]){
  const f=forecast(s,move)
  assert.deepEqual([f.outcome,f.strike,f.boss,f.tick,f.next,f.ward],['win',null,0,tick,null,0])
  assert.deepEqual(f.team.map(t=>t.lost),[0,0,0])
 }
 const low=play(opening(),end,end)
 for(const [i,t] of low.heroes.team.entries())t.hp=low.opening.life[i]=low.opening.openingLife[i]=Number(i===0)
 const f=forecast(low)
 assert.deepEqual([f.outcome,f.team[0].lost,f.restored,f.next],['loss',1,null,null])
 assert.throws(()=>forecast(play(low,end)),/skončil/)
})

test('B7.3c1 · opening HP fixes the phase, including the 60 HP threshold',()=>{
 const s=play(opening(),end,end)
 s.heroes.boss=s.opening.boss=59
 for(const before of [61,60]){
  s.opening.before=before
  const f=forecast(s)
  assert.deepEqual([f.strike.phase,f.strike.force,f.next.energy,f.next.blockFirstCombo],
   before===61?[1,14,3,false]:[2,17,4,true])
 }
 assert.throws(()=>forecast(s,['end','boss']))
})

test('B7.3d1 · after ten turns the same paid fight can end by burning, a strike or a counter',()=>{
 const entry=dashboardEntry()
 const start=replayDashboard({rules:fightRules,entry,moves:toTurn11}).final
 const saved=structuredClone(start)
 assert.equal(start.heroes.turn,11)
 assert.throws(()=>stepDashboardCycle(start,end),/cyklus/)
 for(const [outcome,moves] of Object.entries(endings)){
  const path=moves.slice(0,-1)
  let s=start
  while(path.length>1)s=stepDashboardFight(s,path.shift()).state
  const f=forecast(s,path[0])
  const actual=replayDashboard({rules:fightRules,entry,moves:toTurn11.concat(moves)}).final
  assert.deepEqual([f.outcome,f.finish,f.next,f.nextIntent],
   [outcome,{win:'fire',loss:'strike',draw:'counter'}[outcome],null,null])
  assert.deepEqual(f.team.map(t=>t.hp),actual.heroes.team.map(t=>t.hp))
  assert.equal(f.boss,actual.heroes.boss)
  if(outcome==='draw')assert.deepEqual([f.tick,f.counter.reflected,f.team[0].lost],[4,4,1])
  if(outcome==='win')assert.equal(f.strike,null)
  assert.throws(()=>forecast(actual),/skončil/)
 }
 assert.deepEqual(start,saved)
})

test('B7.3d1 · phase change appears on the next announcement, without leaking a future hand',()=>{
 const s=opening()
 s.heroes.boss=s.opening.boss=s.opening.before=61
 const f=forecast(s,['a','boss'])
 assert.deepEqual([f.boss,f.strike.phase,f.strike.force,f.nextIntent.phase,f.nextIntent.force],
  [55,1,20,2,13])
 assert.equal(f.finish,null)
 f.nextIntent.target.pop()
 assert.deepEqual(forecast(s,['a','boss']).nextIntent.target,[0,1,2])
})

test('B7.3d1 · preview distinguishes an armed restriction from the card that consumes it',()=>{
 const s=opening()
 s.heroes.turn=s.opening.turn=4
 s.heroes.boss=s.opening.boss=s.opening.before=52
 s.blockFirstCombo=true
 const aim=['d','boss']
 const plain=previewDashboard(s,aim)
 assert.deepEqual([plain.blockedCombo,plain.blockFirstCombo],[null,true])
 s.heroes.team[0].shield=s.opening.sh[0]=6
 const paid=previewDashboard(s,aim)
 assert.deepEqual([paid.blockedCombo,paid.blockFirstCombo,paid.hits[0].amount],['d',false,4])
 const {baseline,choices}=compare(s,'d')
 assert.equal(baseline.blockedCombo,null)
 assert.equal(choices[0].forecast.blockedCombo,'d')
 assert.equal(s.blockFirstCombo,true)
 assert.equal(stepDashboardFight(s,aim).blockedCombo,'d')
})
