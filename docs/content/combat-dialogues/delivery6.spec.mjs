import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {combatCatalog} from './dialogue.mjs'
const read=f=>readFileSync(new URL('./'+f,import.meta.url),'utf8')
test('BD67 · shared scenarios, unique ordered checkpoints and actual MP receipt IDs',()=>{
 const rows=read('trace6.jsonl').trim().split('\n').map(l=>JSON.parse(l))
 assert.equal(rows.length,138)
 const cases=['inbox-open','pause-05b-K2','fork-free6','b07-win','b07-retry','b07-return','b07-rewin']
 const last=new Map()
 for(const x of rows){
  for(const field of ['caseId','seed','difficulty','slot','phase','attempt','step','committed','owner','result'])
   assert.ok(Object.hasOwn(x,field))
  assert.ok(cases.includes(x.caseId)&&x.seed===47&&['BD','KS','MP'].includes(x.owner))
  assert.equal(typeof x.committed,'boolean')
  const k=[x.caseId,x.owner,x.origin??x.difficulty].join('/')
  assert.ok(x.step>(last.get(k)??0))
  if(!last.has(k))assert.equal(x.step,1)
  last.set(k,x.step)
  if(x.owner==='MP')assert.ok(x.eventId&&x.revision>0&&x.slot===1)
  if(x.owner==='BD')assert.ok(x.slot===null&&!x.eventId&&!x.revision)
 }
 assert.equal(last.size,30)
})
test('BD67 · dependency closure and transcripts refer to real content',()=>{
 const seen=new Set()
 function scan(f){
  if(seen.has(f))return
  seen.add(f)
  for(const [,path] of read(f).matchAll(/from ['"]([^'"]+)['"]/g)){
   assert.match(path,/^\.\/[a-z\d-]+\.mjs$/)
   scan(path.slice(2))
  }
 }
 for(const entry of ['client','resume-client','encounter5','session5','priority5','priority6','channel6'])scan(entry+'.mjs')
 assert.equal(seen.size,29)
 const out=read('TRANSCRIPTS_6.md')
 assert.equal(out.match(/^## /gm).length,7)
 const texts=new Set(combatCatalog.flatMap(g=>g.lines).map(l=>l.text))
 const spoken=out.split('\n').filter(l=>l.includes(' – ')).flatMap(l=>l.split('|')[4].split(' / '))
 assert.equal(spoken.length,10)
 for(const line of spoken)assert.ok(texts.has(line.split(' – ')[1]),line)
})
