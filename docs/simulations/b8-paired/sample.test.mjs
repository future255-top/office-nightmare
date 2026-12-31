import test from 'node:test'
import assert from 'node:assert/strict'
import {measure,opening,select,checked,contrast,samples} from './sample.mjs'
import {expert} from '../b8/planning.mjs'
import {party} from '../b7-trio.mjs'
import {replayKeeper,keeperIntent,stepKeeper} from '../b7-keeper.mjs'
import {verifyLive} from './live-check.mjs'
import {keeperLine} from './fight.mjs'

test('B8.1f · fixed first win, all 15 pairings and reproducible independent inputs',()=>{
 assert.equal(new Set([...samples.original,...samples.independent]).size,300)
 for(const bad of [[],[1,1],[0],[1.5],[1,undefined]])assert.throws(()=>measure(bad))
 const batches=[]
 const report=measure([47,10],batch=>batches.push(batch))
 assert.equal(report.pairs.length,15)
 for(const {rows} of batches){
  for(const r of rows)assert.deepEqual(r.record.entry,rows[0].record.entry)
 }
 for(const p of report.pairs)assert.equal(p.leftOnly+p.rightOnly+p.neither+p.both,2)
 assert.deepEqual(report,measure([47,10],b=>b.rows.splice(0)))
 assert.deepEqual(report.policies,measure([10,47]).policies)
})
test('B8.1f · only shared victories contribute to HP and speed differences',()=>{
 const win={outcome:'win',turns:9,life:[1,0,9]}
 const other={outcome:'win',turns:8,life:[0,1,1]}
 const loss={outcome:'loss'},draw={outcome:'draw'}
 assert.deepEqual(contrast([[win,other],[win,loss],[draw,win],[draw,loss]]),
  {both:1,leftOnly:1,rightOnly:1,neither:1,rightMinusLeftTurns:-1,rightMinusLeftHp:-8})
})
test('B8.1f · deal 10, one earlier end on Overtime turns a defeat into a one-HP win',()=>{
 const row=checked(select(opening(10).groups,party,{kind:'II',key:'a'}),expert)
 assert.deepEqual([row.outcome,row.turns,row.boss],['loss',6,1])
 assert.deepEqual(row.record.moves[21],['w',0])
 const record={...row.record,moves:row.record.moves.slice(0,21)}
 let state=replayKeeper(record).final
 assert.deepEqual([state.heroes.turn,state.heroes.energy],[5,1])
 assert.deepEqual(keeperIntent(state).forces,[0,0,12])
 assert.deepEqual(keeperIntent(stepKeeper(state,['w',0]).state).forces,[5,5,5])
 function play(m){
  record.moves.push(m)
  state=stepKeeper(state,m).state
 }
 play(['end',0])
 while(state.outcome==='active'){
  assert.ok(state.heroes.turn<=7)
  for(const m of keeperLine(state,expert))play(m)
 }
 const {outcome,turns,life}=verifyLive(record)
 assert.deepEqual([outcome,turns,life],['win',7,[0,1,0]])
})
