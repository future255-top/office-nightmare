import test from 'node:test'
import assert from 'node:assert/strict'
import {timing,timingReport} from './timing.mjs'
import {opening,select,checked} from './sample.mjs'
import {startKeeperFight,stepKeeper} from '../b7-keeper.mjs'
import {party} from '../b7-trio.mjs'
import {expert} from '../b8/planning.mjs'
import {beginner,attacker} from '../b8/strategies.mjs'

const run=(seed,p)=>checked(select(opening(seed).groups,party,{kind:'II',key:'a'}),p).record
test('B8.2e · a recharge with no energy yet is not an opportunity, and never changes the log',()=>{
 const record=run(47,expert),copy=structuredClone(record)
 const t=timing(record)
 assert.deepEqual(t.used,{index:7,turn:2,remaining:5,owner:'ember'})
 assert.deepEqual(t.full,{index:13,turn:3})
 assert.deepEqual(t.next,{index:16,turn:4,remaining:3,heroes:party})
 assert.deepEqual(record,copy)
 assert.equal(record.moves.filter(([k])=>k.startsWith('!')).length,1)
 assert.throws(()=>timing({...record,moves:record.moves.slice(0,-1)}))
})
test('B8.2e · only a living hero can cast in the last turn of a lost fight',()=>{
 const t=timing(run(5,attacker))
 assert.equal(t.outcome,'loss')
 assert.deepEqual(t.next,{index:20,turn:6,remaining:0,heroes:['ember']})
 const {all}=timingReport([{strategy:'attacker',...t}])
 assert.deepEqual([all.beforeLast,all.lastTurn,all.lastSeeds],[0,1,[5]])
})
test('B8.2e · unused, late use and never offered remain separate',()=>{
 const late=timing(run(47,beginner)),unused=timing(run(1,beginner))
 assert.deepEqual([late.first.turn,late.used.turn,late.used.remaining,late.full],[3,7,0,null])
 const entry=run(47,beginner)
 const moves=[]
 let s=startKeeperFight(entry.entry)
 while(s.outcome==='active'&&moves.length<40){
  moves.push(['end',0])
  s=stepKeeper(s,moves.at(-1)).state
 }
 const surrender=timing({...entry,moves})
 assert.equal(surrender.first,null)
 const rows=[late,unused,surrender].map(r=>({strategy:'beginner',...r}))
 const {all,strategies}=timingReport(rows)
 assert.deepEqual([all.fights,all.used,all.unused,all.noOpportunity],[3,1,1,1])
 assert.equal(strategies[0].teams.length,1)
})
