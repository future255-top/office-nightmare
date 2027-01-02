import test from 'node:test'
import assert from 'node:assert/strict'
import {gate} from './gate7.mjs'
import {combatCatalog} from './dialogue.mjs'
test('BD70 · guardian covers protocols, both phases, attempts and five distinct attacks',()=>{
 const seen=new Set(combatCatalog.flatMap(g=>g.lines.map(l=>l.text)))
 for(const id of ['start','retry','shield','attack','repair','one','area','8a','8b','8c','fixed','interrupted','phase','block','low','win']){
  assert.equal(gate[id].length,3)
  for(const text of gate[id]){
   assert.ok(!seen.has(text)&&text.split(' ').length<=14&&text.length<=74,text)
   assert.doesNotMatch(text,/pečať|dátum|účinnosť|Architekt|v ruke|poučil|pomýlil/i)
   seen.add(text)
  }
 }
})
