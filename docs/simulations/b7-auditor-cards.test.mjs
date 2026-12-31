import test from 'node:test'
import assert from 'node:assert/strict'
import {auditorEntry} from './b7-auditor-fixture.mjs'
import {startAuditor} from './b7-auditor-entry.mjs'
import {rules,auditorBattle,auditorIntent,stepAuditorCard as step,replayAuditor} from './b7-auditor.mjs'

const entry=auditorEntry(),first=auditorBattle(startAuditor(entry))
test('B7.7b · a chain with passive damage counts as one action',()=>{
 const a=step(first,['Nox-1']).state
 assert.deepEqual(a.actions,[{key:'Nox-1',owner:1}])
 assert.equal(auditorIntent(a).distinct,1)
 assert.deepEqual(first.actions,[])
 assert.deepEqual(first.opening.recent,[])
})
test('B7.7b · targets and hero identity are separate from the ability key',()=>{
 const a=step(first,['Nox-2',0]).state,b=step(first,['Nox-2',2]).state
 assert.deepEqual(a.actions,b.actions)
 const c=step(a,['Nox-0']).state
 assert.equal(auditorIntent(c).distinct,2)
 assert.equal(auditorIntent(c).findings,0)
})
test('B7.7b · an ultimate has a single independent key',()=>{
 const s=structuredClone(first)
 s.heroes.charge=6
 const a=step(s,['!1']).state
 assert.deepEqual(a.actions,[{owner:1,key:'!1'}])
 assert.equal(auditorIntent(a).repeats,0)
 assert.throws(()=>step(a,['!1']))
})
test('B7.7b · replay computes the history and cannot import a finding or stale move',()=>{
 const log={rules,entry,moves:[['r'],['a'],['Nox-0']]}
 const {final}=replayAuditor(JSON.parse(JSON.stringify(log)))
 assert.deepEqual(auditorIntent(final).recent,['a','Nox-0'])
 assert.equal(auditorIntent(final).distinct,3)
 assert.throws(()=>replayAuditor({...log,findings:2}))
 for(const m of [['end'],['v',0],['Nox-2'],['a',2],['!0'],['Nox-2',3]])
  assert.throws(()=>step(first,m))
})
