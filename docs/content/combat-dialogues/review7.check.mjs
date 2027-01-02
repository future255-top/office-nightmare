import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {entry,load,replay,auditorLines} from './fixtures7.mjs'
import {auditor7} from './auditor7.mjs'
import {lookup7} from './selector7.mjs'
import {gate} from './gate7.mjs'
import {audit} from './audit7.mjs'
import {colleagues,persistence7} from './team7.mjs'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
test('BD79 · stable unique voice IDs, complete speaker labels, mobile lengths',()=>{
 const ids=new Map()
 function add(id,text){
  assert.ok(!ids.has(id))
  assert.ok(text.trim()===text&&text.length<=74&&text.split(' ').length<=14,text)
  assert.ok(!/\s{2}|\{.*\}|\bundefined\b/.test(text))
  ids.set(id,text)
 }
 for(const [stage,k] of [[8,gate],[9,audit]])for(const cue of Object.keys(k)){
  for(let n=0;n<3;n++){
   const line=lookup7(stage,cue,n)
   assert.equal(line.speaker,stage===8?'firewall':'auditor')
   assert.equal(line.text,k[cue][n])
   add(line.id,line.text)
  }
 }
 for(const [hero,lines] of Object.entries(colleagues)){
  lines.forEach((text,i)=>add('bd7.'+hero+'.'+i,text))
  add('bd7.'+hero+'.persistence',persistence7[hero])
 }
 assert.equal(ids.size,136)
 for(let i=0;i<3;i++){
  const jobs=[...load('samples'+i),...load('pair'+i).fights]
  for(const f of jobs)for(const l of f.log.flatMap(x=>x.lines))assert.equal(ids.get(l.id),l.text)
 }
})
test('BD79 · missing proof and real shield removal remain distinct, even if the voice window is closed',()=>{
 const base=load('base0')[9].base
 for(let seed=47;seed<70;seed++){
  const a=entry(9,base,auditorLines[0].team,seed)
  const frame=replay(a,[['end']])
  if(frame.announcement.name!=='Nedostatok dôkazov')continue
  for(const n of [0,6]){
   const battle=structuredClone(frame.battle)
   battle.heroes.team[0].shield=n
   battle.opening.sh[0]=n
   const before=replay({...a,battle},[])
   const after=replay({...a,battle},[['end']])
   const e=auditor7({before,after,move:['end']})
   assert.equal(e.cue,n?'stripped':'missing')
   assert.equal(e.stripped,Math.min(n,5))
  }
  return
 }
 assert.fail('No evidence turn')
})
test('BD79 · shared trace and recorded transcripts are linked to the measured runs',()=>{
 const trace=read('trace7.jsonl').trim().split('\n').map(s=>JSON.parse(s))
 assert.equal(trace.length,69)
 for(const t of trace){
  for(const k of ['caseId','seed','difficulty','slot','phase','attempt','step','committed','owner','result','routeId','revision','eventId'])
   assert.ok(Object.hasOwn(t,k))
  if(t.owner==='MP')assert.ok(t.revision>0&&t.slot&&t.eventId)
 }
 assert.equal(trace.filter(t=>!t.committed).length,12)
 assert.deepEqual(JSON.parse(read('validation7.json')),load('validation7'))
 const text=read('TRANSCRIPTS_7.md')
 assert.ok(text.match(/^## \d+\./gm).length>=12)
 for(const t of ['33 ťahov','prijatou námietkou','Výhra bez použitia','prehra','otvorený pokus','67 ťahov'])assert.ok(text.includes(t))
})
