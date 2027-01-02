import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from './dialogue.mjs'
import {voiceHistory} from './voice-history.mjs'
import {readFileSync} from 'node:fs'
test('BD34 · bounded text memory survives JSON and never carries tactics or story',()=>{
 const h=voiceHistory('a')
 for(const g of catalog)for(const l of g.lines)h.heard(l)
 const obj=JSON.parse(JSON.stringify(h.save()))
 assert.equal(obj.used.length,48)
 assert.deepEqual(voiceHistory('a',obj).save(),obj)
 assert.equal(voiceHistory('b',obj).save().used.length,0)
 const prior=h.prior('next',{version:1,campaignId:'previous',story:['hydra'],last:{boss:'architect'}})
 assert.equal(prior.last,null)
 assert.deepEqual(prior.story,[])
 assert.equal(prior.texts.length,48)
 assert.ok(!/rng|hand|bossCount/.test(JSON.stringify(obj)))
})
test('BD34 · opening and retry repetition are measured separately',()=>{
 const {reset,persistent}=JSON.parse(readFileSync(new URL('repeat.json',import.meta.url)))
 assert.equal(reset.attempts,persistent.attempts)
 for(const k of ['open','line','exchange','afterLoss'])assert.ok(persistent.counts[k].repeat<reset.counts[k].repeat)
 assert.ok(persistent.maxBytes<1500)
})
