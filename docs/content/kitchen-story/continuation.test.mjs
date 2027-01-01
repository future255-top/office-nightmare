import test from 'node:test'
import assert from 'node:assert/strict'
import {assess,acknowledge} from './evidence4.mjs'
import {createTutor,tick} from './tutor.mjs'
const c={source:'commit',run:'a',battle:'a1',seq:1,window:1,turn:1,stage:2,wins:1,facts:[],events:[],revealed:[]}
test('Mlčanie pri šetrení, dôkaze zvládnutia a samotnom zostatku',()=>{
 for(const [x,r,reason] of [[{}, {savedOnPurpose:true},'saving'],[{facts:['cardPaid']} ,{},'understood'],[{energy:3},{},'ordinary']]){
  const a=assess(null,{...c,...x},r)
  assert.equal(a.reason,reason)
  assert.ok(!a.context.focus)
 }
})
test('Dve odlišné odkryté odpovede, jedna pripomienka, prehra raz za pokus',()=>{
 const state=tick(createTutor('a'),{...c,facts:['readIntent']})
 const e={...c,seq:2,turn:2,window:2,exposure:{turn:1,unprotected:true}}
 const m=assess(null,e).memory
 assert.equal(assess(m,e).context,null)
 assert.equal(assess(m,{...e,seq:3}).memory.exposed,1)
 const a=assess(m,{...e,seq:4,turn:3,window:3,exposure:{turn:2,unprotected:true}})
 const h=tick(state,a.context).active
 assert.equal(h.id,'defend')
 const said=acknowledge(a.memory,a.context,h)
 assert.equal(assess(said,{...c,seq:5}).reason,'alreadyExplained')
 const lost={...c,result:'loss',seq:6}
 const l=assess(said,lost)
 assert.equal(assess(l.memory,{...lost,seq:7}).memory.losses,1)
 assert.equal(assess(l.memory,{...lost,seq:8,battle:'a2'}).reason,'repeatLoss')
})
test('Pri ohni, dvojici a cene ulti treba potvrdenie a aktuálny kontext',()=>{
 const d={...c,events:[{type:'pairRules'}],revealed:['fire'],ultShort:true}
 for(const [k,id] of [[{question:'fire'},'fire'],[{question:'pair'},'pair'],[{rejected:'ultimateCost'},'ultCost']]){
  const r={...k,confirmed:true,battle:c.battle,seq:c.seq}
  assert.equal(assess(null,d,r).context.focus,id)
  assert.ok(!assess(null,c,r).context.focus)
  assert.ok(!assess(null,d,{...r,seq:0}).context.focus)
 }
})
