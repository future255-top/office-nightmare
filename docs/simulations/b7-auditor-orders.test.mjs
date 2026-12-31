import test from 'node:test'
import assert from 'node:assert/strict'
import {auditorEntry} from './b7-auditor-fixture.mjs'
import {cycleRules,replayAuditor} from './b7-auditor.mjs'
import {compareAuditorOrders as compare} from './b7-auditor-orders.mjs'

const end=['end'],entry=auditorEntry()
const play=moves=>replayAuditor({rules:cycleRules,entry,moves}).final
test('B7.7c1 · same damage and energy, a later Chronos hit saves Aegis',()=>{
 const s=play([['a'],end,end]),copy=structuredClone(s)
 const moves=[['a'],['Nox-0'],['Nox-2',1]]
 const {legal,unavailable}=compare(s,moves)
 assert.deepEqual([legal.length,unavailable],[6,0])
 assert.equal(new Set(legal.map(t=>t.boss)).size,1)
 assert.equal(new Set(legal.map(t=>t.energy)).size,1)
 assert.deepEqual(legal[0].hp,[0,19,8])
 const safe=legal.find(t=>t.moves[2][0]==='a')
 assert.deepEqual(safe.hp,[4,19,8])
 assert.deepEqual([legal[0].force,safe.force],[22,18])
 assert.ok(!/"(hand|pile|discard|rng|deck|opening)"/.test(JSON.stringify(legal)))
 safe.moves[2][0]='fake'
 assert.equal(moves[0][0],'a')
 assert.deepEqual(s,copy)
})
test('B7.7c1 · every legal order is re-priced, third ability protects all three shields',()=>{
 const s=play([end])
 const two=compare(s,[['g'],['d']])
 const three=compare(s,[['g'],['d'],['v',0]])
 assert.deepEqual(two.legal[0].loss,[7,7,7])
 assert.deepEqual(three.legal[0].loss,[0,2,2])
 assert.ok(three.legal.every(t=>t.needed===0&&t.stripped.every(n=>n===0)))
})
test('B7.7c1 · rejects duplicate, hidden or stale choices, invalid targets and extra turns',()=>{
 const s=play([])
 for(const moves of [[['a']],[['a'],['a']],[['a'],['u']],[['r'],['end']],
  [['a'],['Nox-2',3]],[['a'],['!0']],Array(2)])assert.throws(()=>compare(s,moves))
 assert.throws(()=>compare(play([end,end,end]),[['a'],['r']]),/cyklu/)
})
test('B7.7c1 · a loan can enable a second action that cannot be played first',()=>{
 const s=play([])
 s.heroes.energy=s.opening.e=1
 const {legal,unavailable}=compare(s,[['a'],['r']])
 assert.equal(unavailable,1)
 assert.deepEqual(legal.map(t=>t.moves),[[['r'],['a']]])
})
