import test from 'node:test'
import assert from 'node:assert/strict'
import {dashboardTargets} from './b7-dashboard-preview.mjs'
import {dashboardEntry,toTurn11,endings} from './b7-dashboard-fixture.mjs'
import {fightRules,cycleRules,rules,dashboardIntent,stepDashboardFight as step,replayDashboard} from './b7-dashboard.mjs'
import {choose,targets} from './b7-dashboard-cycle-check.mjs'
import {begin} from './b3-abilities.mjs'
import {cards} from './b2-cards.mjs'

const entry=dashboardEntry()
const log=moves=>({rules:fightRules,entry,moves})
const play=moves=>replayDashboard(log(moves))
const hp=s=>s.heroes.team.map(h=>h.hp)
const end=['end']
const reload=x=>JSON.parse(JSON.stringify(x))
const first=play([]).initial

test('B7.3d · one paid campaign, three endings, no reply after a lethal dose',()=>{
 const fork=play(toTurn11).final
 assert.deepEqual([fork.heroes.turn,hp(fork),fork.heroes.boss],[11,[3,0,5],23])
 for(const [outcome,tail] of Object.entries(endings)){
  const moves=toTurn11.concat(tail)
  const {final,steps}=play(moves)
  const r=steps.at(-1).result
  assert.equal(final.outcome,outcome)
  assert.equal(final.opening,null)
  assert.deepEqual(final.heroes.hand,[])
  assert.deepEqual([hp(final),final.heroes.boss],[outcome==='win'?[3,0,5]:[0,0,0],outcome==='loss'?23:0])
  if(outcome==='win')assert.deepEqual([r.tick,r.strike],[4,null])
  if(outcome==='draw')assert.deepEqual([r.tick,r.reflected,r.loss],[4,4,[1,0,0]])
  for(const action of [end,['d','boss'],['!0']])assert.throws(()=>step(final,action),/skončil/)
  assert.throws(()=>play(moves.concat([end])),/skončil/)
 }
})

test('B7.3d · reload a full draw at every decision, including the break between cycles',()=>{
 const moves=toTurn11.concat(endings.draw)
 const {initial,steps,final}=play(moves)
 for(let n=0;n<=moves.length;n++){
  const saved=replayDashboard(reload(log(moves.slice(0,n)))).final
  assert.deepEqual(saved,n?steps[n-1].state:initial)
  assert.deepEqual(moves.slice(n).reduce((s,m)=>step(s,m).state,saved),final)
 }
 for(const patch of [{rules},{rules:cycleRules},{rules:'other'},{outcome:'win'},{moves:[['end',0]]}])
  assert.throws(()=>replayDashboard({...log(moves),...patch}))
 assert.deepEqual(play(moves.slice(0,7)),replayDashboard({...log(moves.slice(0,7)),rules:cycleRules}))
})

test('B7.3d · compare three fixed target orders on seed 47',()=>{
 const outcomes=targets.map(order=>{
  let s=first
  for(let i=0;i<100&&s.outcome==='active';i++)s=step(s,choose(s,order)).state
  return [s.outcome,s.heroes.turn,s.heroes.boss,hp(s)]
 })
 assert.deepEqual(outcomes,[
  ['loss',9,35,[0,0,0]],['win',12,0,[0,3,0]],['loss',11,13,[0,0,0]]
 ])
})

// Isolated boundary cases. Campaign replays above never accept injected HP.
function third(boss){
 const s=structuredClone(first)
 Object.assign(s.opening,{boss,before:boss,turn:3})
 Object.assign(s.heroes,{boss,turn:3})
 return s
}
test('B7.3d · freeze the announcement at 61 HP even when a card crosses 60',()=>{
 const before=step(third(61),['a','boss']).state
 assert.equal(before.heroes.boss,55)
 const {state:s,result:r}=step(before,end)
 assert.deepEqual([r.strike.phase,r.strike.force,s.heroes.energy,s.blockFirstCombo],[1,14,3,false])
 assert.deepEqual([dashboardIntent(s).phase,dashboardIntent(s).force],[2,23])
})

test('B7.3d · at 60 HP one link blocks a combo without repair or energy loss, then expires',()=>{
 const one=step(third(60),['a','filter']).state
 const {state:s,result:r}=step(one,end)
 assert.deepEqual([r.strike.phase,r.strike.force,r.restored,s.opening.crystals.filter],[2,17,null,0])
 assert.deepEqual([s.heroes.energy,s.blockFirstCombo],[4,true])
 const later=step(s,end).state
 assert.equal(later.blockFirstCombo,false)
 const both=third(60)
 both.heroes.charge=6
 const offline=step(step(both,['a','filter']).state,['!1','dax']).state
 assert.equal(step(offline,end).state.blockFirstCombo,false)
})

function comboState(hand,team=['aegis','chronos','ember']){
 const s=third(60)
 s.blockFirstCombo=true
 s.heroes=begin(team,{hand,boss:60,maxBoss:150,ward:4,charge:6})
 s.heroes.turn=3
 s.deck=hand.map(key=>({key,id:cards.find(c=>c.key===key).id,tier:'I'}))
 return s
}

test('B7.3d · only one bonus, preserve base damage, shield, payment and next synergy',()=>{
 const s=comboState(['v','d','u'])
 s.heroes.fire=[4,4]
 const ready=step(s,['v',0]).state
 assert.equal(ready.blockFirstCombo,true)
 const bash=step(ready,['d','boss'])
 assert.deepEqual([bash.blockedCombo,bash.hits[0].amount,bash.state.heroes.team[0].shield],['d',4,8])
 const fire=step(bash.state,['u','boss'])
 assert.deepEqual(fire.hits.map(h=>h.amount),[10,9,1])
 assert.deepEqual([fire.state.heroes.energy,fire.state.heroes.fire],[0,[]])
 assert.equal(ready.blockFirstCombo,true)
})

test('B7.3d · blocked detonation leaves both doses available, Ember still adds one on tick',()=>{
 const s=step(comboState(['h','u']),['h']).state
 const paid=step(s,['u','boss'])
 assert.deepEqual([paid.blockedCombo,paid.state.heroes.fire,paid.hits.map(h=>h.amount)],['u',[4,4],[10,1]])
 const reply=step(paid.state,end)
 assert.deepEqual([reply.result.tick,reply.state.heroes.fire],[5,[4]])
})

test('B7.3d · conditional attack never spends a block without the required effect',()=>{
 const s=comboState(['d','B'])
 const hit=step(s,['d','boss'])
 assert.equal(hit.state.blockFirstCombo,true)
 const echo=step(hit.state,['B','boss'])
 assert.deepEqual([echo.blockedCombo,echo.hits[0].amount],['B',8])
 const hex=comboState(['Hex-2'],['aegis','chronos','hex'])
 hex.heroes.curseUntil=3
 assert.equal(step(hex,['Hex-2','filter']).state.blockFirstCombo,true)
 const strike=step(hex,['Hex-2','boss'])
 assert.deepEqual([strike.blockedCombo,strike.hits[0].blocked],['Hex-2',4])
})

test('B7.3d · charged ultimates lose just their conditional bonus',()=>{
 const s=step(comboState(['v']),['v',0]).state
 const chrono=step(s,['!1','boss'])
 assert.deepEqual([chrono.blockedCombo,chrono.hits[0].amount,chrono.state.heroes.energy],['!1',14,1])
 const hex=comboState(['Hex-0'],['aegis','chronos','hex'])
 const marked=step(hex,['Hex-0','boss']).state
 const ult=step(marked,['!2','boss'])
 assert.deepEqual([ult.blockedCombo,ult.hits.map(h=>h.amount)],['!2',[10]])
 const broken=step(marked,['!2','dax'])
 assert.equal(broken.state.blockFirstCombo,true)
 assert.deepEqual(broken.hits.map(h=>h.target),['dax'])
})

test('B7.3d · support synergies retain their normal cost and base attack',()=>{
 for(const [id,key,base,setup] of [
  ['elixir','x',6,h=>h.fire=[4]],
  ['oracle','Oracle-1',4,h=>h.round.triggered.push('oracle')],
  ['nexus','Nexus-2',5,h=>h.team[0].shield=1]
 ]){
  const s=comboState([key],['aegis','chronos',id])
  setup(s.heroes)
  const {state,hits,blockedCombo}=step(s,[key,'boss'])
  assert.deepEqual([blockedCombo,hits[0].amount,state.heroes.energy],[key,base,key==='x'?2:3])
 }
})

test('B7.3d · target previews show suppression and never consume the pending block',()=>{
 const s=step(comboState(['v','d']),['v',0]).state
 const before=structuredClone(s)
 const options=dashboardTargets(s,'d')
 assert.deepEqual(options.map(x=>x.hits[0].amount),[4,4,4])
 for(const opt of options){
  const confirmed=step(s,opt.move)
  assert.equal(confirmed.blockedCombo,'d')
  assert.deepEqual(opt.hits,confirmed.hits)
  assert.deepEqual(opt.intent,dashboardIntent(confirmed.state))
  assert.equal(opt.energy,confirmed.state.heroes.energy)
 }
 assert.deepEqual(s,before)
})
