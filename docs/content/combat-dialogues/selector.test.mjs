import test from 'node:test'
import assert from 'node:assert/strict'
import {startDialogue,restoreDialogue} from './dialogue.mjs'
const party=['aegis','chronos','ember']
const base={boss:'hydra',party,battleId:'b',seed:22}
const frame=(seq,type,extra={})=>({seq,turn:seq,battleId:'b',phase:1,alive:party,events:[{type}],...extra})
test('priority, silence and replay after JSON',()=>{
 const run=startDialogue(base)
 const first=frame(1,'open',{events:[{type:'strike',amount:3},{type:'open'}]})
 assert.match(run.advance(first)[0].id,/\.open\./)
 assert.deepEqual(run.advance(first),[])
 const saved=JSON.parse(JSON.stringify(run.save()))
 const restored=restoreDialogue(saved,'b')
 const next=[frame(2,'blocked'),frame(3,'blocked')]
 assert.deepEqual(restored.advance(next[0]),[])
 run.advance(next[0])
 assert.deepEqual(restored.advance(next[1]),run.advance(next[1]))
 assert.deepEqual(restored.save(),run.save())
 assert.throws(()=>restoreDialogue(saved,'other'))
 saved.state.heroCount=2
 assert.throws(()=>restoreDialogue(saved,'b'))
})
test('no player text over a tutorial card or immediately after',()=>{
 const run=startDialogue({...base,tutorial:true})
 assert.deepEqual(run.advance(frame(1,'open',{blocked:true})),[])
 assert.deepEqual(run.advance(frame(2,'blocked')),[])
 assert.equal(run.advance(frame(3,'blocked')).length,1)
})
test('story power is tied to actual use once',()=>{
 const team=['hex','ember','volt']
 const run=startDialogue({...base,boss:'auditor',party:team})
 const events=[{type:'powerUsed',actor:'hex',power:'Právna medzera'}]
 assert.deepEqual(new Set(run.advance(frame(1,'',{alive:team,events})).map(x=>x.speaker)),new Set(['hex','auditor']))
 assert.deepEqual(run.advance(frame(3,'',{seq:2,alive:team,events})),[])
})
test('BD8 · absence, death, false heal and different position never steal credit',()=>{
 for(const team of [party,[...party].reverse()]){
  const run=startDialogue({...base,party:team})
  const events=[{type:'heal',actor:'elixir',target:'ember',amount:3},{type:'hit',actor:'aegis',amount:6},
    {type:'heal',actor:'chronos',target:'ember',amount:0}]
  assert.deepEqual(run.advance(frame(1,'',{alive:['chronos','ember'],events})),[])
  assert.throws(()=>run.advance(frame(2,'blocked')))
  const next=frame(2,'',{alive:['chronos','ember'],events:[{type:'hit',actor:'ember',amount:5}]})
  assert.equal(run.advance(next)[0].speaker,'ember')
 }
})
test('BD8 · rejected moves, contradictory repeats, identity and phase',()=>{
 for(const change of [{party:['ember','ember','aegis']},{boss:'other'},{party:['x','y','z']}])
  assert.throws(()=>startDialogue({...base,...change}))
 const run=startDialogue(base)
 const before=run.save()
 for(const f of [frame(1,'unknown'),frame(1,'phase',{phase:2}),frame(1,'open',{battleId:'old'}),frame(2,'open')])
  assert.throws(()=>run.advance(f))
 assert.deepEqual(before,run.save())
 run.advance(frame(1,'open'))
 assert.throws(()=>run.advance(frame(1,'retry')))
 assert.deepEqual(run.advance(frame(2,'hit',{outcome:'draw',alive:[]})),[])
 assert.throws(()=>run.advance(frame(3,'open')))
})
test('BD8 · no retelling the same situation or recycling the previous wording',()=>{
 let history=[],last
 for(let attempt=2;attempt<10;attempt++){
  const run=startDialogue({...base,attempt},history)
  const out=run.advance(frame(1,'retry'))
  assert.notEqual(out[0].text,last)
  last=out[0].text
  assert.ok(run.advance(frame(3,'blocked',{seq:2})).length)
  assert.deepEqual(run.advance(frame(5,'blocked',{seq:3})),[])
  history=run.history()
 }
})
test('BD8 · reserve assistance requires final phase and actual reserve identity',()=>{
 const run=startDialogue({...base,boss:'architect'})
 const support=(seq,phase,ally)=>frame(seq,'',{phase,events:[{type:'support',ally}]})
 assert.deepEqual(run.advance(support(1,1,'hex')),[])
 assert.deepEqual(run.advance(support(2,2,'hex')),[])
 assert.deepEqual(run.advance(support(3,3,'ember')),[])
 assert.deepEqual(run.advance(support(4,3,'invalid')),[])
 assert.equal(run.advance(support(5,3,'nox'))[0].id,'a.3.support.nox.1')
})
test('BD8 · special exchanges never cross into free play or wrong action',()=>{
 const alive=['nexus','aegis','nox']
 const event={type:'powerUsed',actor:'nexus',power:'Neoprávnený prístup'}
 for(const [mode,e] of [['free',event],['story',{...event,actor:'nox'}],['story',{...event,power:'Právna medzera'}]]){
  const run=startDialogue({...base,boss:'admin',party:alive,mode})
  assert.deepEqual(run.advance(frame(1,'',{alive,events:[e]})),[])
 }
})
test('BD9 · both Architect transitions can speak in the same attempt across a save',()=>{
 const run=startDialogue({...base,boss:'architect'})
 run.advance(frame(1,'open'))
 const second=run.advance(frame(2,'phase',{turn:3,phase:2}))
 assert.match(second[0].id,/\.phase\./)
 const resumed=restoreDialogue(JSON.parse(JSON.stringify(run.save())),'b')
 const third=resumed.advance(frame(3,'phase',{turn:5,phase:3}))
 assert.match(third[0]?.id??'',/^a\.3\.phase\./)
 assert.deepEqual(resumed.advance(frame(4,'phase',{turn:7,phase:3})),[])
})
