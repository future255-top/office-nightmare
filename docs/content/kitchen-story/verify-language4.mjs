import test from 'node:test'
import assert from 'node:assert/strict'
import {corpus,summary} from './pace4.mjs'
import {whole,pages} from './pace.mjs'
import {sections} from './learning-map.mjs'
import {exchanges} from './relations4.mjs'
test('Terminológia, súkromie, opakovanie a zalomenie',()=>{
 const lines=[...corpus,...sections,...exchanges.flatMap(x=>x.lines.map(l=>l.text))]
 for(const t of lines){
  assert.doesNotMatch(t,/pasívk|pasívok|targeting|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\+421\s*\d/i)
  assert.ok(pages(t).every(x=>x.length<=96))
 }
 const long=whole.filter(x=>x.length>20)
 assert.equal(new Set(long).size,long.length)
 assert.ok(summary.pace.every(row=>row[4]>=240&&row[4]<=360))
})
