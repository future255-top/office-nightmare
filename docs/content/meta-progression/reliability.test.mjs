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
import {empty,install,readSlot,fresh,validateState} from './campaign.mjs'
const route=['elixir','oracle','hex','aurora','volt','nexus','nox']
const initial=(id='run')=>fresh(id,'Pracovný deň',route)
const base=()=>install(empty(),1,initial())
test('MP14 · independent slots, common profile',()=>{
 const root=install(install(base(),2,initial('two')),3,initial('three'))
 assert.deepEqual(root.profile.slots,['run','two','three'])
 assert.throws(()=>install(root,4,initial('four')))
 const s=readSlot(root,1).current
 s.health.chronos.hp=0
 assert.throws(()=>validateState(s))
 assert.equal(readSlot(root,1).current.health.chronos.hp,32)
 for(const x of [{chapter:16},{lowest:'Nadčasy'},{team:['hex','aegis','ember']},{rescued:['oracle']}]){
   assert.throws(()=>validateState({...initial(),...x}))
 }
})
