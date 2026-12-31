import test from 'node:test'
import assert from 'node:assert/strict'
import {endingEntry,toTurn21,endings} from './b7-auditor-endings.mjs'
import {compareAuditor} from './b7-auditor-options.mjs'
import {auditorIntent,stepAuditorFight as step,replayAuditor,cycleRules,fightRules} from './b7-auditor.mjs'

const entry=endingEntry(),end=['end']
const play=moves=>replayAuditor({rules:fightRules,entry,moves})
const {final:last,steps}=play(toTurn21)
test('B7.7d · decision at one HP, no further strikes or actions after any outcome',()=>{
 assert.deepEqual([last.heroes.turn,last.heroes.boss,last.heroes.team.map(h=>h.hp)],[21,8,[1,0,0]])
 for(const [outcome,path] of Object.entries(endings)){
  const {final,steps}=play(toTurn21.concat(path))
  assert.equal(final.outcome,outcome)
  assert.equal(auditorIntent(final),null)
  assert.throws(()=>step(final,end))
  if(outcome==='draw')assert.equal(steps.at(-1).result.reflected,8)
 }
 assert.throws(()=>replayAuditor({rules:cycleRules,entry,moves:toTurn21}))
})
test('B7.7d · ending the turn, reflecting and lethal cast have different forecasts',()=>{
 const copy=structuredClone(last),a=step(last,['v',0]).state
 const {baseline,choices}=compareAuditor(a)
 assert.deepEqual([baseline.finish,baseline.outcome],['strike','loss'])
 const f=choices.find(c=>c.forecast.move[0]==='!0').forecast
 assert.deepEqual([f.finish,f.outcome,f.counter.reflected],['counter','draw',8])
 const b=step(step(last,['g']).state,['v',0]).state
 const win=compareAuditor(b).choices.find(c=>c.forecast.move[0]==='d').forecast
 assert.deepEqual([win.finish,win.outcome,win.strike],['card','win',null])
 assert.deepEqual(last,copy)
})
test('B7.7d · crossing 84 during a cast cannot change the announced phase',()=>{
 const s=play([]).final
 s.opening.boss=s.opening.before=s.heroes.boss=85
 const a=step(s,['h']).state
 assert.equal(auditorIntent(a).phase,1)
 const b=step(a,end).state
 assert.ok(b.heroes.boss<=84)
 assert.equal(auditorIntent(b).phase,2)
})
test('B7.7d · two repeats stop at three findings, a report resets only findings',()=>{
 const s=structuredClone(last)
 s.opening.findings=2
 const a=step(step(s,['v',0]).state,['g']).state
 const p=auditorIntent(a)
 assert.deepEqual([p.repeats,p.added,p.findings,p.force],[2,1,3,33])
 for(const [i,t] of steps.entries()){
  if(!t.result||t.state.heroes.turn%3!==1)continue
  assert.deepEqual(t.state.opening.recent,t.result.strike.recent)
  assert.equal(t.state.opening.findings,0)
  assert.deepEqual(play(toTurn21.slice(0,i+1)).final,t.state)
 }
})
