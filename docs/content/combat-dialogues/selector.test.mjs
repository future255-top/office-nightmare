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
