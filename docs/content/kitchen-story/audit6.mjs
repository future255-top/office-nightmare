import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync(new URL('routes6.json',import.meta.url)))
assert.equal(data.length,21)
assert.equal(new Set(data.map(r=>r.first+'/'+r.i)).size,21)
assert.equal(data.reduce((sum,r)=>sum+r.prefix,0),5044)
for(const r of data){
 assert.equal(r.phase,'meetingDone')
 assert.equal(r.verifiedReturn,true)
 assert.equal(r.last,r.first==='Nox'?'Nexus':'Nox')
 assert.ok(r.steps>1&&r.options>=1)
 if(r.first==='Elixir'){
  assert.equal(r.source,'meetingLines')
  for(const key of ['b07-retry','b07-win','b07-return','b07-rewin'])assert.ok(r.trace.some(t=>t.caseId===key))
 }
}
console.log('21/21 · 5044 prefix steps, 21 wins, 21 rewards and 21 returns')
