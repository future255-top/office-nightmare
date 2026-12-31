import test from 'node:test'
import assert from 'node:assert/strict'
import {outcome} from '../../../v2/live/combat.mjs'
import {teams} from '../../../v2/campaign/path.mjs'
import {afterHydra,fight} from '../b4-controls.mjs'
import {rewardEntries} from '../b4-returns.mjs'
import {fightRecord} from '../b7-keeper-fight-check.mjs'
import {verifyLive} from './live-check.mjs'

const {hydra,reward}=afterHydra(47)
const build=(run,opening=hydra.moves)=>{
 const {moves,s}=fight(run)
 return {record:fightRecord(run,opening,moves),
  expected:{outcome:outcome(s),turns:s.turn,life:s.life,actions:moves.length}}
}

test('B8 · verify both boss traces for every v21 reward and Elixir slot on deal 47',()=>{
 const counts=[]
 for(const team of teams(reward)){
  const {runs}=rewardEntries(reward,team)
  counts.push(Object.keys(runs).length)
  for(const run of Object.values(runs)){
   const {record,expected}=build(run)
   const copy=JSON.parse(JSON.stringify(record))
   assert.deepEqual(verifyLive(copy),expected)
   assert.deepEqual(copy,record)
  }
 }
 assert.deepEqual(counts,[17,12,11,11])
})

test('B8 · reject unfinished fights, forged data and impossible team or reward',()=>{
 const {record}=build(rewardEntries(reward,0).runs['+a'])
 for(const edit of [
  r=>r.entry.hydra.moves.pop(),
  r=>r.moves.pop(),
  r=>r.moves.push(['end']),
  r=>r.life=[48,32,28],
  r=>r.entry.team.reverse(),
  r=>r.entry.reward={kind:'NEW',key:'A',replace:'d'},
  r=>r.entry.reward={kind:'II',key:'l'}
 ]){
  const copy=structuredClone(record)
  edit(copy)
  assert.throws(()=>verifyLive(copy))
 }
})

test('B8 · firstTwo injury controls restore only the v21 teams allowed after one or two falls',()=>{
 for(const [seed,allowed] of [[1027,[2]],[1028,[1,3]]]){
  const {hydra,reward}=afterHydra(seed,'Elixir','firstTwo')
  assert.deepEqual(teams(reward),allowed)
  const outcomes=new Set()
  for(const team of allowed){
   for(const run of Object.values(rewardEntries(reward,team).runs)){
    const {record,expected}=build(run,hydra.moves)
    assert.deepEqual(verifyLive(record),expected)
    outcomes.add(expected.outcome)
   }
  }
  assert.deepEqual(outcomes,new Set(['win','loss']))
 }
})
