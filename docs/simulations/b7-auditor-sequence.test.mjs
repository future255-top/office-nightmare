import test from 'node:test'
import assert from 'node:assert/strict'
import {endingEntry,toTurn21,endings} from './b7-auditor-endings.mjs'
import {fightRules,replayAuditor} from './b7-auditor.mjs'
import {previewAuditorSequence as preview,compareAuditorFightOrders as compare,
 compareAuditorOrders as cycle} from './b7-auditor-orders.mjs'

const record={rules:fightRules,entry:endingEntry(),moves:toTurn21}
const {steps,final:solo}=replayAuditor(record)

test('B7.7d1 · different shields lead to a draw or a loss at one HP',()=>{
 const copy=structuredClone(solo)
 assert.equal(preview(solo).outcome,'loss')
 const weak=preview(solo,[['g'],['!0']])
 const strong=preview(solo,[['v',0],['!0']])
 assert.deepEqual([weak.outcome,weak.finish,weak.counter.reflected,weak.boss],['loss','strike',7,1])
 assert.deepEqual([strong.outcome,strong.finish,strong.counter.reflected,strong.boss],['draw','counter',8,0])
 assert.deepEqual(strong.blocked,[19,0,0])
 assert.equal(strong.nextEnergy,null)
 assert.deepEqual(solo,copy)
})
test('B7.7d1 · short lethal actions are legal alone, unfinished orders are excluded',()=>{
 const single=preview(solo,[['d']])
 assert.deepEqual([single.outcome,single.finish,single.hp,single.force],['win','card',[1,0,0],null])
 assert.throws(()=>preview(solo,[['d'],['g']]))
 const plan=compare(solo,endings.win)
 assert.equal(plan.unavailable,4)
 assert.ok(plan.legal.every(t=>t.outcome==='win'&&t.moves.at(-1)[0]==='d'))
 assert.throws(()=>cycle(solo,endings.win),/cyklu/)
})
test('B7.7d1 · the next inspection carries two keys but no findings after the report',()=>{
 const s=steps.find(t=>t.state.heroes.turn===6).state
 const result=preview(s,[['v',0],['l',0],['p']])
 assert.equal(result.nextFindings,0)
 assert.deepEqual(result.nextRecent,['l','p'])
 assert.throws(()=>preview(s,[['end']]))
 assert.throws(()=>preview(s,[['v',0],['l',0],['p'],['d']]))
})
