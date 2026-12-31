import test from 'node:test'
import assert from 'node:assert/strict'
import {sasEntry} from './b7-sas-fixture.mjs'
import {sasLog,play,finish,append} from './b7-sas-log.mjs'
import {sasTurn as turn,confirmSasMove as confirm} from './b7-sas-turn.mjs'
const start=sasLog(sasEntry()),end=['end']
const skip=(n,log=start)=>play(log,Array(n).fill(end))
test('B7.5e1 · a surcharge prevents a cast but never hides the other owners',()=>{
 const s=skip(2)
 const v=turn(s)
 assert.equal(v.choices.find(c=>c.forecast.move[0]==='Volt-0').cost,2)
 const left=play(s,[['g'],['a','boss']])
 const w=turn(left)
 assert.ok(!w.choices.some(c=>c.forecast.move[0]==='Volt-0'))
 assert.ok(w.choices.some(c=>c.forecast.move[0]==='r'))
 assert.throws(()=>confirm(left,w.cursor,['Volt-0','boss']))
})
test('B7.5e1 · forecast compares both targets without revealing the next hand',()=>{
 const log=sasLog(sasEntry(['aegis','chronos','elixir']))
 const fourth=skip(3,log)
 assert.deepEqual(turn(fourth).baseline.warning,{name:'Celkový súčet',target:2,force:28})
 const s=skip(4,log),v=turn(s)
 const hits=v.choices.filter(c=>c.forecast.move[0]==='a')
 assert.deepEqual(hits.map(c=>c.forecast.strike.force),[28,22,22])
 assert.deepEqual(hits[1].forecast.minions,[0,6])
 assert.equal(hits[1].bossDamageDelta,0)
 assert.deepEqual(Object.keys(hits[1].forecast.next),['energy','handSize'])
 const next=confirm(s,v.cursor,['a','batch1'])
 assert.equal(turn(next).baseline.strike.force,22)
 assert.throws(()=>confirm(next,turn(next).cursor,['!0','batch1']))
 assert.equal(turn(s).baseline.strike.force,28)
})
test('B7.5e1 · divergent histories and duplicate taps cannot reuse a cursor',()=>{
 const v=turn(start),a=confirm(start,v.cursor,['a','boss']),b=confirm(start,v.cursor,['r'])
 assert.throws(()=>confirm(a,v.cursor,end))
 assert.throws(()=>confirm(a,turn(b).cursor,end))
 assert.deepEqual(turn(JSON.parse(JSON.stringify(a))),turn(a))
})
test('B7.5e1 · no options while lost, visiting or awaiting settlement, draw resets cursor',()=>{
 const first=sasLog(),lost=finish(first,'loss')
 for(const record of [lost,append(lost,'menu'),finish(first,'win')]){
  const v=turn(record)
  assert.deepEqual([v.cursor,v.choices,v.baseline],[null,[],null])
  assert.throws(()=>confirm(record,turn(first).cursor,end))
 }
 const draw=finish(first,'draw')
 assert.deepEqual(turn(draw).cursor.played,[])
 assert.throws(()=>confirm(draw,turn(first).cursor,end))
})
