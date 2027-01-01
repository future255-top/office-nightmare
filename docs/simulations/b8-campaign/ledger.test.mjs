import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {campaign} from './paths.mjs'
import {rebuild,series,resume,snapshot} from './ledger.mjs'
import {goals} from './challenge-study.mjs'
import {restoreJournal,openJournal} from '../b6/journal.mjs'
import {writeSlot,readSlot} from './checkpoint.mjs'

const run=campaign(47,'elixir','average',{control:true})
const logs=series(10,run.record)
const encode=JSON.stringify
test('B8 · verified history through all three kitchens and revised Auditor party, one payout per goal',()=>{
 const j=rebuild(10,run.record,{claim:true})
 assert.equal(j.ledger.owned.length,10)
 assert.equal(j.challenges.claimed.length,14)
 assert.deepEqual(j.challenges.claimed,j.challenges.completed)
 const checked=restoreJournal(openJournal(j.ledger.campaignId),JSON.parse(encode(j)))
 assert.ok(checked.accepted)
 assert.equal(j.events.filter(e=>e.kind==='begin').length,run.rows.length)
 const s=snapshot(10,run.record)
 assert.deepEqual(s.challenges.claimed,[])
 assert.deepEqual(s.challenges.completed,j.challenges.completed)
 assert.deepEqual(resume(null,encode(s)),{accepted:true,after:s})
 assert.deepEqual(run.record,logs.at(-1))
})
test('B8 · tampering, foreign branch, changed decisions, truncated save and repeated claim',()=>{
 const old=snapshot(3,logs[2],true),good=snapshot(5,logs[4],true)
 assert.ok(resume(old,encode(good)).accepted)
 for(const change of [s=>s.ledger.owned.push('sas'),s=>s.challenges.claimed.push('hydra-team'),
  s=>s.revision++,s=>s.record.events[0].moves[0]=['unknown'],s=>series(5,s.record)[0].seed++,
  s=>s.record.entry.reward=null]){
  const d=structuredClone(good);change(d)
  const r=resume(old,encode(d))
  assert.ok(!r.accepted);assert.equal(r.after,old)
 }
 assert.ok(!resume(good,encode(old)).accepted)
 assert.ok(!resume(old,encode(good).slice(0,-6)).accepted)
 assert.ok(!resume(old,encode(snapshot(3,logs[2],false))).accepted)
})
test('B8 · one replacement for B5, B7 and B6, interruption and stale writer retain the good slot',t=>{
 const dir=mkdtempSync(join(tmpdir(),'office-b8-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const file=join(dir,'campaign')
 const old=snapshot(1,logs[0]),next=snapshot(3,logs[2])
 assert.ok(writeSlot(file,null,old).accepted)
 assert.ok(!writeSlot(file,old,next,{beforeRename(){throw Error('interrupted')}}).accepted)
 assert.deepEqual(readSlot(file,old),{accepted:true,after:old})
 assert.ok(writeSlot(file,old,next).accepted)
 assert.ok(!writeSlot(file,old,next).accepted)
 assert.ok(!writeSlot(file,null,old).accepted)
 assert.deepEqual(readSlot(file),{accepted:true,after:next})
})
test('B8 · 700 histories, first wins and goal counts are distinct quantities',()=>{
 const s=JSON.parse(readFileSync(new URL('./challenges.json',import.meta.url)))
 assert.equal(s.attempts,10401);assert.equal(s.grants,6411)
 assert.equal(Object.keys(s.earned).length,28)
 assert.equal(Object.values(s.earned).reduce((a,b)=>a+b),s.paid)
 for(const [id,n] of Object.entries(s.earned)){
  const b=s.first[id].boss
  assert.equal(n,s.tables.reduce((sum,t)=>sum+(t[b].eligible[id]??0),0))
 }
 const check=goals(10004,'nox')
 assert.equal(check.history.at(-1).boss,check.history.length)
})
test('B8 · interrupted turn retains an active ticket without settling the same fight twice',()=>{
 const pending=structuredClone(logs[2])
 const play=pending.events[0],moves=play.moves
 play.moves=moves.slice(0,2)
 pending.events=[play]
 const frozen=snapshot(3,pending,false,'run-x')
 assert.equal(frozen.ledger.owned.length,2)
 assert.ok(frozen.active)
 pending.events.push({...play,from:2,moves:moves.slice(2)})
 const finished=snapshot(3,pending,false,'run-x')
 assert.equal(finished.ledger.owned.length,3)
 assert.ok(resume(frozen,encode(finished)).accepted)
 assert.ok(!resume(frozen,encode(snapshot(3,pending,false,'run-y'))).accepted)
 assert.ok(!resume(finished,encode(frozen)).accepted)
})
