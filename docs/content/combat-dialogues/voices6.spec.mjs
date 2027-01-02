import test from 'node:test'
import assert from 'node:assert/strict'
import {combatCatalog,battleCatalog,startDialogue} from './dialogue.mjs'
import {chairLines} from './voices6.mjs'
test('BD57 · nine grounded cues, three distinct short statements, no 11b',()=>{
 const all=combatCatalog.flatMap(g=>g.lines)
 assert.equal(battleCatalog.flatMap(g=>g.lines).length,1451)
 for(const key of ['id','text'])assert.equal(new Set(all.map(l=>l[key])).size,all.length)
 const cues=new Set(chairLines.map(x=>x.cue))
 assert.equal(cues.size,9)
 for(const cue of cues){
  const pool=new Set(),party=['chronos','ember','aegis']
  for(let seed=0;seed<24;seed++){
   const g=startDialogue({boss:'meeting',party,seed,battleId:'b'})
   const frame={battleId:'b',phase:2,turn:1,seq:1,alive:party,events:[{type:'reaction',cue}]}
   const [l]=g.advance(frame)
   assert.ok(l.text.length<=64&&l.text.split(' ').length<=14)
   assert.doesNotMatch(l.text,/desiat|Chronos|ľudsk|právomoc|ukončen|predvídal/i)
   pool.add(l.text)
   assert.deepEqual(g.advance({...frame,seq:2,turn:4}),[])
  }
  assert.equal(pool.size,3)
 }
})
