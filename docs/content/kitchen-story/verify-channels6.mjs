import test from 'node:test'
import assert from 'node:assert/strict'
import {priority6,bridge55} from './channels6.mjs'
import {journal,admit} from './journal5.mjs'
import {lesson} from './inbox5.mjs'
test('KS70 · B07 safe silence, no BD55 calls on unsupported stage',()=>{
 const s=journal('ks6')
 s.window='test'
 assert.equal(priority6(s).block,false)
 assert.equal(priority6(s,{mismatch:true}).block,true)
 assert.equal(bridge55({},null,s,{event:{stage:7}}),null)
 admit(s,{},lesson('vote7','Test'))
 assert.equal(priority6(s).block,true)
 assert.equal(priority6(s,{notice:true}).owner,'notice')
 assert.deepEqual(s.profile.read,[])
})
