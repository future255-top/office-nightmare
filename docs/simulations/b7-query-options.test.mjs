import test from 'node:test'
import assert from 'node:assert/strict'
import {queryEntry,toTurn19,endings} from './b7-query-endings.mjs'
import {reserveEntry} from './b7-query-fixture.mjs'
import {fightRules,replayQuery,stepQueryFight} from './b7-query.mjs'
import {compareQuery,movesFor,queryMoves} from './b7-query-options.mjs'

const end=['end']
const run=(moves,start=queryEntry())=>replayQuery({rules:fightRules,entry:start,moves}).final
const cast=(s,...move)=>stepQueryFight(s,move).state

test('B7.4d2 · only shielding the announced DELETE victim prevents the lost card',()=>{
 const s=run([end]),before=structuredClone(s)
 const {baseline,choices}=compareQuery(s)
 assert.equal(baseline.next.handSize,4)
 const shields=choices.filter(t=>t.forecast.move[0]==='v')
 assert.deepEqual(shields.map(t=>[t.forecast.move[1],t.hpDelta,t.handDelta,t.cost]),
  [[0,[0,0,0],0,1],[1,[0,0,0],0,1],[2,[0,0,8],1,1]])
 shields[0].forecast.team[0].hp=0
 shields[2].forecast.move.pop()
 assert.deepEqual(s,before)
 assert.deepEqual(movesFor(s,'v'),[['v',0],['v',1],['v',2]])
})

test('B7.4d2 · extra damage includes the ROLLBACK heal prevented by the second attack',()=>{
 const s=run([end,end],reserveEntry('Hex'))
 assert.deepEqual(movesFor(s,'Hex-3'),[])
 const marked=cast(s,'Hex-0')
 const {choices,baseline}=compareQuery(marked)
 const hit=choices.find(t=>t.forecast.move[0]==='Hex-3')
 assert.deepEqual([hit.forecast.actionLoss,baseline.healed,hit.bossDamageDelta],[5,5,10])
 const spent=cast(marked,'h')
 assert.deepEqual(queryMoves(spent),[['Hex-3']])
 assert.throws(()=>cast(spent,'u'))
})

test('B7.4d2 · redraw cannot take the hidden card or itself, discounted cards stay playable',()=>{
 const s=run([end,end],reserveEntry('Oracle'))
 assert.deepEqual(movesFor(s,'Oracle-3'),[['Oracle-3','u'],['Oracle-3','Oracle-1'],['Oracle-3','h']])
 assert.deepEqual(movesFor(s,s.removed),[])
 s.heroes.energy=0
 s.heroes.round.discount='Oracle-1'
 const {choices}=compareQuery(s)
 assert.deepEqual(choices.map(c=>[c.forecast.move,c.cost]),[[['Oracle-1'],0]])
})

test('B7.4d2 · last survivor, single available ultimate, no next-deal delta after loss',()=>{
 const s=run(toTurn19)
 const {choices}=compareQuery(s)
 assert.deepEqual(choices.map(c=>c.forecast.move),[['d'],['v',0],['g'],['!0']])
 assert.equal(choices.at(-1).cost,2)
 assert.ok(choices.every(c=>c.handDelta===null&&c.energyDelta===null))
 const lost=run(toTurn19.concat(endings.loss))
 assert.deepEqual(queryMoves(lost),[])
 assert.throws(()=>compareQuery(lost),/skončil/)
 assert.deepEqual(queryMoves(cast(s,'!0')).filter(([k])=>k.startsWith('!')),[])
})
