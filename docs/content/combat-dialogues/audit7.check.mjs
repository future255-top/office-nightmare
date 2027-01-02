import test from 'node:test'
import assert from 'node:assert/strict'
import {gate} from './gate7.mjs'
import {audit} from './audit7.mjs'
import {combatCatalog} from './dialogue.mjs'
test('BD72 · protocol, history, findings, five attacks and narrow scope of objection',()=>{
 const seen=new Set([...Object.values(gate).flat(),...combatCatalog.flatMap(g=>g.lines.map(l=>l.text))])
 for(const key of ['start','retry','inspection','repeat','finding','evidence','missing','stripped','report','9a','cleared','9b','accepted','phase','low','win']){
  assert.equal(audit[key].length,3)
  for(const text of audit[key]){
   assert.ok(!seen.has(text)&&text.length<=74&&text.split(' ').length<=14,text)
   assert.doesNotMatch(text,/Chronos|vinn|Architekt|výpis|nuly|ľudsk|poučil|zlyhal|haha/i)
   seen.add(text)
  }
 }
 for(const s of audit.accepted)assert.match(s,/prirážk/i)
})
