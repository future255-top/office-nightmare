import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,deliveryCatalog,startDialogue} from './dialogue.mjs'
import {heroes} from './roster.mjs'
import {ultVoices} from './ult-voices.mjs'
test('BD35 · only ten additions to the legacy voices, mobile length and identity',()=>{
 assert.equal(catalog.filter(x=>x.kind==='hero'&&x.event==='ultimate').length,0)
 const lines=deliveryCatalog.flatMap(g=>g.lines)
 assert.equal(lines.length,1403)
 assert.equal(new Set(lines.map(l=>l.id)).size,1403)
 assert.equal(new Set(lines.map(l=>l.text)).size,1403)
 assert.deepEqual(ultVoices.map(x=>x.lines[0].speaker).sort(),[...heroes].sort())
 for(const {lines:[l]} of ultVoices)assert.ok(l.text.length<=64&&l.text.split(' ').length<=14)
})
test('BD35 · every actor in all three positions, absent, fallen, muted and recent',()=>{
 for(const id of heroes)for(const slot of [0,1,2]){
  const party=heroes.filter(x=>x!==id).slice(0,2)
  party.splice(slot,0,id)
  const cfg={party,personal:true,boss:'hydra',battleId:'u',seed:42,timing:'salient'}
  function hear(actor,alive=party,opts={},history=[]){
   const d=startDialogue({...cfg,...opts},history)
   return d.advance({battleId:'u',seq:1,turn:1,alive,phase:1,events:[{type:'ultimate',actor}]})
    .filter(x=>x.speaker!=='hydra')
  }
  assert.equal(hear(id)[0]?.speaker,id)
  assert.deepEqual(hear(id,party.filter(h=>h!==id)),[])
  assert.deepEqual(hear(heroes.find(h=>!party.includes(h))),[])
  assert.deepEqual(hear(id,party,{personal:false}),[])
  assert.deepEqual(hear(id,party,{tutorial:true}),[])
  assert.deepEqual(hear(id,party,{},['ult.'+id]),[])
 }
})
