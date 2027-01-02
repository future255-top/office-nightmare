// Offline playback of a recorded textual transcript. Does not write campaign state.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {journal,admit,nextText,respond} from './journal5.mjs'
import {seal7,reopen7} from './restore7.mjs'
import {papers7} from './papers7.mjs'
import {route} from './rescues.mjs'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8').trim()
const sample=JSON.parse(read('sample7.json'))
const rows=JSON.parse(read('routes7.json'))
const events=read('trace7.jsonl').split('\n').map(l=>JSON.parse(l))
const row=rows.find(r=>r.first===sample.first&&r.difficulty===sample.difficulty)
assert.equal(row.transcript,createHash('sha256').update(JSON.stringify([sample.read,sample.pages,sample.prep,sample.reserve])).digest('hex'))
assert.deepEqual(events.filter(e=>e.routeId.startsWith('47-1-Elixir-')),sample.trace)
assert.equal(rows.length,21)
assert.equal(new Set(events.map(t=>t.eventId)).size,events.length)
for(const r of rows){
 assert.equal(r.phase,'auditorDone')
 assert.ok(r.teams[2].includes('hex')&&!r.teams[2].includes(r.reserve[0]))
}
const output={full:[],short:[],resume:[],back:[]}
const phases={'12.1a':'firewallOpening','12.1b':'prize8','13a':'auditorOpening','13b':'auditorDone'}
for(const mode of ['full','short']){
 let s={...journal('demo'),campaign:1,rescued:route('elixir')}
 for(const t of sample.read.filter(x=>x.leg==='main')){
  if(mode==='short'&&t.kind==='lesson')continue
  if(t.id==='13a'&&mode==='full')output.full.push(sample.prep)
  s.phase=phases[t.id]??(s.stage===9?'auditor':'firewall')
  if(t.id==='13a')s.stage=9
  s.seq++
  s.window=String(s.seq)
  admit(s,{phase:s.phase,turn:0},{...t,lines:t.lines.map(text=>({text}))})
  assert.equal(nextText(s).id,t.id)
  s=respond(s,'offer')
  if(mode==='short'){
   s=respond(s,'skip')
   output.short.push(t.id+' · preskočené')
   continue
  }
  while(nextText(s)){
   let x=nextText(s)
   if(t.id==='13b'&&x.at===3){
    // Minimal prepared host for demonstration. Real path validation is in route7.
    const h={run:s.run,profile:'demo',revision:80,slot:1,seq:s.seq}
    const p={campaignNo:1,rescued:s.rescued,phase:s.phase}
    const {box,stamp}=await seal7(s,h,p)
    assert.equal(papers7(s),null)
    s=await reopen7(box,{...h,stamp},{ready:()=>true},p)
    assert.deepEqual(nextText(s),x)
    output.resume.push('Pred zatvorením · '+x.lines[x.at-1].text,'Po obnove · '+x.lines[x.at].text)
   }
   output.full.push(t.id+' · '+x.lines[x.at].text)
   s=respond(s,'next')
  }
 }
 assert.equal(papers7(s).sheets.length,2)
 output[mode].push(sample.reserve.text)
}
for(const t of sample.trace.filter(t=>['return-room2','replay-settled'].includes(t.caseId)))
 output.back.push(t.routeId+' · '+t.result+' → '+t.phase)
assert.equal(output.back.length,3)
const choice=process.argv[2]??'short'
if(choice==='--check')console.log('OK · 4 ukážky, '+events.length+' bodov')
else if(Object.hasOwn(output,choice))console.log(output[choice].join('\n'))
else throw Error('short | full | resume | back')
