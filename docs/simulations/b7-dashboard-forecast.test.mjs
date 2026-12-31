import test from 'node:test'
import assert from 'node:assert/strict'
import {inboxLog,winInbox} from './b7-inbox-fixture.mjs'
import {prepareDashboard} from './b7-dashboard-entry.mjs'
import {dashboardBattle,stepDashboardCycle} from './b7-dashboard.mjs'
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
