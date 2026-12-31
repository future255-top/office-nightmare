import test from 'node:test'
import assert from 'node:assert/strict'
import {players,runFight} from '../b8/run.mjs'
import {average} from '../b8/strategies.mjs'
import {startKeeperFight,replayKeeper} from '../b7-keeper.mjs'
import {keeperEntries} from './entries.mjs'
import {verifyLive} from './live-check.mjs'
import {keeperLine,keeperFight} from './fight.mjs'

const {groups}=keeperEntries(runFight(47,average).record)
const {entry}=groups[0].variants[groups[0].exchanges[0].swap]

test('B8.1e · six styles, four teams and two reward types match each v21 decision',()=>{
 for(const g of groups){
  const {swap,upgrade}=g.exchanges[0]
  for(const i of [swap,upgrade]){
   const {entry,hand}=g.variants[i]
   const saved=structuredClone(entry)
   for(const p of players){
    const row=keeperFight(entry,p)
    const {outcome,turns,life,actions}=row
    assert.deepEqual(row.hand,hand)
    assert.deepEqual(verifyLive(row.record),{outcome,turns,life,actions})
    assert.equal(row.limit,null)
   }
   assert.deepEqual(entry,saved)
  }
 }
})
test('B8.1e · hidden order, RNG and discard do not change any policy or its previews',()=>{
 const s=startKeeperFight(entry),before=structuredClone(s)
 const hidden={...s,rng:0,discard:['p'],heroes:{...s.heroes,pile:s.heroes.pile.toReversed()}}
 for(const p of players)assert.deepEqual(keeperLine(s,p),keeperLine(hidden,p))
 keeperLine(s,{plan({view,advance}){
  assert.ok(!['seed','rng','pile','discard','entry'].some(k=>k in view))
  assert.throws(()=>advance(['end',0]))
  const next=advance([view.hand[0],0])
  assert.equal(next.view.turn,view.turn)
  assert.ok(!('pile' in next.view))
  view.team[0].hp=0
  return {moves:[]}
 }})
 assert.deepEqual(s,before)
})
test('B8.1e · the time limit keeps a resumable prefix separate from a real loss',()=>{
 for(const limits of [{maxTurns:1},{maxActions:2}]){
  const short=keeperFight(entry,players[5],limits)
  assert.equal(short.outcome,'incomplete')
  assert.equal(short.limit,limits.maxTurns?'turns':'actions')
  assert.equal(replayKeeper(short.record).final.outcome,'active')
  assert.deepEqual(keeperFight(entry,players[5]).record.moves.slice(0,short.actions),short.record.moves)
 }
 assert.throws(()=>keeperFight(entry,average,{maxActions:0}))
 assert.throws(()=>keeperFight(entry,{...average}))
})
