import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {data,validation,transcripts} from './report5.mjs'
import {common,receipts} from './fixtures5.mjs'
import {config5,project5} from './encounter5.mjs'
const trials=data()
test('BD54 · 240 distinct legal traces, paired modes, no forced overshoot',()=>{
 const report=validation(trials)
 assert.equal(trials.length,240)
 assert.equal(Object.keys(report.counts).length,12)
 for(const n of Object.values(report.counts))assert.equal(n,20)
 assert.equal(new Set(trials.map(t=>JSON.stringify([t.stage,t.contract,...t.trace.map(v=>v[3])]))).size,240)
 assert.equal(new Set(trials.map(t=>t.seed)).size,240)
 for(const {results,trace} of trials){
  for(const r of results){
   assert.ok(r.boss<=4&&r.team<=2&&r.pairs<=1)
   if(r.outcome==='loss')assert.ok(!r.events.some(e=>e[0]===trace.at(-1)[0]))
  }
 }
 assert.deepEqual(report,JSON.parse(readFileSync(new URL('./validation5.json',import.meta.url))))
 assert.equal(transcripts(trials)+'\n',readFileSync(new URL('./TRANSCRIPTS_5.md',import.meta.url),'utf8'))
})
test('BD54 · projected facts are independent of hidden pile and future randomness',()=>{
 for(const x of common())for(const d of x.battles){
  const rs=receipts(x,d),cfg=config5(rs[0],{run:'public'})
  for(const r of rs){
   const expected=project5(cfg,r),copy=structuredClone(r)
   assert.ok(expected)
   for(const f of [copy.before,copy.after].filter(Boolean)){
    const trap={get(){throw Error('hidden read')}}
    Object.defineProperty(f.battle,'rng',trap)
    Object.defineProperty(f.battle.heroes,'pile',trap)
   }
   assert.deepEqual(project5(cfg,copy),expected)
   assert.doesNotMatch(JSON.stringify(expected.packet),/"(hand|pile|deck|rng|legal|tactics|announcement)":/)
   assert.equal(project5(cfg,{...r,confirmed:false}),null)
  }
 }
})
test('BD54 · rejected writes and stale receipts do not consume even a pending opening line',async()=>{
 const {dependencies,stages}=await import('./route5.mjs')
 const {memory,p}=await dependencies(process.env.B11_ROOT)
 const {readCommit,encounter5}=await import('./encounter5.mjs')
 for(const x of common())for(const d of x.battles){
  const db=memory(d.start),commit=p['commit'+stages[d.stage-3]]
  const input={source:'commit',stage:d.stage,state:d.start}
  const r=readCommit(p,db,input),cfg=config5(r,{run:'failed'})
  const game=encounter5(cfg)
  const a=game.accept(r)
  assert.equal(a.count,1)
  const before=game.save(),move=d.frames[1].last.move
  db.fail.add(p.checkpoint)
  assert.equal(commit(db,d.start,move),null)
  db.fail.clear()
  for(const rejected of [null,commit(db,d.start,['bogus']),d.start]){
   const bad=readCommit(p,db,{...input,prior:d.start,state:rejected,move})
   assert.equal(bad,null)
   assert.equal(game.accept(bad),null)
  }
  assert.deepEqual(game.save(),before)
  assert.ok(game.next(a.view))
  assert.equal(game.next(a.view),null)
 }
})
