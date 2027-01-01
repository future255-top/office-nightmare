import test from 'node:test'
import assert from 'node:assert/strict'
import {dialogueId,dialogueMode,packetEvents} from './contracts.mjs'
import {bosses} from './catalog.mjs'
test('MP13 · 15 identities and one authoritative KS9 change',()=>{
 assert.equal(new Set(bosses.map(b=>dialogueId(b.id))).size,15)
 assert.equal(dialogueId('Replicator'),'replica')
 assert.equal(dialogueMode('daily'),'free')
 const e={type:'difficulty',mode:'campaign',difficulty:'Nadčasy',at:3,key:'a/1/difficulty/2'}
 const b={campaign:'a',visit:1,expected:1,revision:2,events:[e]}
 assert.equal(packetEvents(1,b,'x').length,1)
 assert.equal(packetEvents(1,{...b,events:[]},'x').length,0)
 assert.throws(()=>packetEvents(1,{...b,events:[e,e]},'x'))
})
