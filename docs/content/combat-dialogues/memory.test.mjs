import test from 'node:test'
import assert from 'node:assert/strict'
import {liveDialogue,readMemory} from './memory.mjs'
const party=['aegis','volt','nox']
const options={party,seed:3,battleId:'b',boss:'architect',campaignId:'one'}
const step=(type,seq,turn,outcome='active')=>({battleId:'b',phase:1,alive:party,turn,seq,outcome,events:[{type}]})
test('BD13 · only a confirmed previous attempt, no cross-campaign recall',()=>{
 const d=liveDialogue(options)
 d.advance(step('open',1,1))
 d.advance(step('blocked',2,3))
 assert.equal(d.memory().last,null)
 d.advance(step('loss',3,4,'loss'))
 const memory=JSON.parse(JSON.stringify(d.memory()))
 assert.equal(memory.last.blocked,true)
 assert.deepEqual(memory.story,[])
 for(const [key,value,want] of [['campaignId','one',true],['campaignId','two',false],['attempt',3,false],['boss','keeper',false]]){
  const retry=liveDialogue({...options,battleId:'r',attempt:2,[key]:value},memory)
  retry.advance({...step('retry',1,1),battleId:'r'})
  assert.equal(retry.save().engine.log[0].events.some(e=>e.type==='recall'),want)
 }
})
test('BD13 · story progress independent of voices, stale IDs, copies and repeat wins',()=>{
 const d=liveDialogue({...options,boss:'keeper'},{campaignId:'one',version:1,texts:['unknown'],story:['keeper','keeper']})
 d.advance({...step('defeated',1,1,'win'),blocked:true})
 const copy=d.memory()
 assert.deepEqual(copy.story,['keeper'])
 assert.deepEqual(copy.texts,[])
 copy.story.push('architect')
 assert.equal(d.memory().story.length,1)
 assert.equal(d.memory().last,null)
 assert.deepEqual(readMemory(copy,'other').story,[])
})
