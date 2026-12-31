import test from 'node:test'
import assert from 'node:assert/strict'
import {beforeKeeperDraw,hydraSteps} from '../../../v2/live/replay.mjs'
import {average} from '../b8/strategies.mjs'
import {rules} from '../b7-keeper.mjs'
import {replayAttempts} from '../b7-keeper-retry.mjs'
import {opening,select} from './sample.mjs'
import {party} from '../b7-trio.mjs'
import {verifyLive} from './live-check.mjs'
import {keeperFight} from './fight.mjs'
import {replayFirst,retries} from './retry.mjs'
import {injuries} from './retry-injuries.mjs'

const baseline=seed=>select(opening(seed).groups,party,{kind:'II',key:'a'})
test('B8.2f · six independent second attempts use one real defeat and skip a first win',()=>{
 const rows=[],report=retries([1,11],row=>rows.push(row))
 assert.deepEqual(report.losses,[1])
 assert.equal(report.first.win,1)
 assert.deepEqual(rows[1].branches,{})
 assert.equal(report.variants.length,6)
 const {first,branches}=rows[0]
 for(const {id,fights,win,wonInTwo} of report.variants){
  assert.equal(fights,1)
  assert.equal(wonInTwo,1+win)
  const log=branches[id]
  assert.deepEqual(log.events.slice(0,1),first.events)
  const restored=replayAttempts(log)
  assert.deepEqual(restored.attempts[0].final,replayAttempts(first).attempts[0].final)
  assert.equal(restored.economy.claims.length,1)
  assert.equal(restored.attempts.length,2)
  assert.equal(restored.phase,win?'won':'lost')
 }
 const {repeat,defend,replaceEmber,exchangeG}=branches
 assert.deepEqual(repeat.events[2].moves,repeat.events[0].moves)
 assert.equal(replayAttempts(repeat).phase,'lost')
 assert.equal(replayAttempts(defend).phase,'won')
 assert.deepEqual(replaceEmber.events[1].reward,first.entry.reward)
 assert.deepEqual(exchangeG.events[1].team,first.entry.team)
 const stale=structuredClone(exchangeG)
 stale.events[2].ticket=first.events[0].ticket
 assert.throws(()=>replayAttempts(stale))
 assert.throws(()=>retries([1,1]))
})

test('B8.2f · a real simultaneous knockout starts a fresh attempt, never a post-loss branch',()=>{
 const entry=baseline(47)
 entry.hydra.moves=hydraSteps.map(k=>[k])
 const record={rules,entry,moves:[...beforeKeeperDraw,'end'].map(k=>[k])}
 const checked=verifyLive(record)
 assert.equal(checked.outcome,'draw')
 const {done,opened}=replayFirst({...checked,record,boss:0})
 assert.deepEqual(done.economy,opened.economy)
 assert.equal(done.phase,'active')
 assert.equal(done.ticket.attempt,2)
 assert.deepEqual(done.attempts[1],opened.attempts[0])
})

test('B8.2f · action and turn limits cannot be counted as defeats',()=>{
 for(const guard of [{maxTurns:1},{maxActions:1}]){
  const row=keeperFight(baseline(1),average,guard)
  assert.equal(row.outcome,'incomplete')
  assert.throws(()=>replayFirst(row),/Nedokončený/)
 }
})

test('B8.2f · match the actual team after firstTwo, including injury costs on 1028',()=>{
 const logs=[]
 const r=injuries([1001,1004,1027,1028],pair=>logs.push(pair))
 assert.deepEqual(r.hydra,{win:3,loss:1,draw:0})
 assert.deepEqual(r.byDown.map(g=>g.firstTwo.fights),[1,1,1])
 for(const {average,firstTwo} of logs){
  assert.deepEqual(average.entry.team,firstTwo.entry.team)
  assert.deepEqual(average.entry.reward,firstTwo.entry.reward)
  assert.equal(average.entry.hydra.seed,firstTwo.entry.hydra.seed)
 }
 assert.deepEqual(r.examples[0].firstTwo.hp,[26,34,18])
 assert.deepEqual(r.examples[1].firstTwo.hp,[32,15,14])
 assert.equal(r.examples[1].firstTwo.payment,4)
 assert.deepEqual(r.examples[1].firstTwo.max,[34,32,21])
 assert.equal(r.byDown[1].firstTwo.activeWounds,0)
 assert.equal(r.byDown[2].firstTwo.activeWounds,1)
})
