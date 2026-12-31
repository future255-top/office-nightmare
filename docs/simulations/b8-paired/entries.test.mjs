import test from 'node:test'
import assert from 'node:assert/strict'
import {startKeeper} from '../b7-keeper-entry.mjs'
import {afterHydra} from '../b4-controls.mjs'
import {average} from '../b8/strategies.mjs'
import {runFight} from '../b8/run.mjs'
import {keeperEntries,positions} from './entries.mjs'

const source=runFight(47,average).record
const injury=seed=>({...source,seed,moves:afterHydra(seed,'Elixir','firstTwo').hydra.moves})
test('B8.1d · 51 legal rewards share all nine positions, including 24 paired swaps',()=>{
 const snapshot=structuredClone(source)
 const {order,groups}=keeperEntries(source)
 assert.deepEqual(order,[0,2,7,4,6,8,5,3,1])
 assert.deepEqual(groups.map(g=>g.variants.length),[17,12,11,11])
 assert.deepEqual(groups.map(g=>g.exchanges.length),[8,6,5,5])
 for(const {variants,hp,exchanges} of groups){
  for(const {entry,hand} of variants){
   const start=startKeeper(entry)
   assert.deepEqual(start.first.heroes.hand,hand)
   assert.deepEqual(start.first.heroes.team.map(h=>[h.hp,h.max]),hp)
   assert.deepEqual(positions(start),order)
  }
  for(const {slot,upgrade,swap} of exchanges){
   const a=variants[upgrade],b=variants[swap]
   assert.deepEqual(a.entry.reward,{kind:'II',key:slot})
   assert.equal(b.entry.reward.replace,slot)
   assert.deepEqual(a.hand.map(k=>k===slot?b.entry.reward.key:k),b.hand)
  }
 }
 groups[0].variants[0].entry.hydra.moves.length=0
 assert.deepEqual(source,snapshot)
 assert.deepEqual(groups[1].variants[0].entry.hydra,snapshot)
})
test('B8.1d · recovery and reserve eligibility come from the actual route',()=>{
 assert.equal(keeperEntries({...source,rescue:'oracle'}).groups.length,1)
 const wounded=[1027,1028].map(n=>keeperEntries(injury(n)))
 assert.equal(wounded.flatMap(w=>w.groups).length,3)
 for(const {groups} of wounded)for(const {team} of groups)assert.ok(team.includes('elixir'))
 assert.throws(()=>keeperEntries(injury(1001)))
 assert.throws(()=>keeperEntries({...source,moves:[]}))
})
test('B8.1d · a duplicated hidden card cannot pass as a match',()=>{
 const entry=startKeeper(keeperEntries(source).groups[0].variants[0].entry)
 entry.first.heroes.pile[2]=entry.first.heroes.hand[0]
 assert.throws(()=>positions(entry))
})
