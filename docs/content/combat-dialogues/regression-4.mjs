// Join by exact route and attempt rather than counting replays as new battles.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {cohort,count,freq,sum} from './cohort.mjs'
import {clients,summary} from './client-data.mjs'
import {replay} from './reactions.mjs'
const folder=process.argv[2]
const data=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
const raw=name=>readFileSync(folder+'/'+name,'utf8')
const models={},fair=data('fairness-4')
for(const mode of ['home','day','extra2']){
 const n=mode==='day'?48:24
 const indices=Array.from({length:n},(_,i)=>i)
 const rows=indices.filter(i=>i%12===0).flatMap(i=>raw('f'+mode+i).trim().split('\n').map(l=>JSON.parse(l)))
 let cursor=0,finished=0
 const paths=new Set(),h=createHash('sha256')
 for(const x of cohort(folder+'/out',mode,indices)){
  assert.ok(!paths.has(x.id))
  paths.add(x.id)
  for(const [i,row] of x.rows.entries()){
   const actual=rows[cursor++]
   assert.equal(actual.mode,mode)
   assert.deepEqual(actual.index,[x.i,x.j,i])
   assert.equal(actual.path,x.id)
   for(const k of ['boss','attempt','outcome','turns'])assert.equal(actual[k],row[k])
   assert.ok(!actual.alerts.mismatch)
   h.update(JSON.stringify(row)+'\n')
  }
  const last=x.rows.at(-1)
  if(last.stage===15&&last.outcome==='win')finished++
 }
 assert.equal(cursor,rows.length)
 const byBoss=freq(rows.map(x=>x.boss))
 assert.equal(Object.keys(byBoss).length,15)
 const outcome=freq(rows.map(x=>x.outcome))
 assert.deepEqual(outcome,fair.byMode[mode].outcome)
 assert.equal(rows.length,fair.byMode[mode].battles)
 models[mode]={routes:paths.size,finished,battles:rows.length,retries:count(rows,x=>x.attempt>1),
  byBoss,outcome,digest:h.digest('hex')}
}
const a=clients(folder)
assert.deepEqual(summary(a),data('client-results').all)
const b=[72,90,108,126].flatMap(i=>JSON.parse(raw('client'+i)))
assert.equal(b.length,216)
assert.equal(new Set([...a,...b].map(x=>x.difficulty+'/'+x.n)).size,432)
const seen=new Set(a.flatMap(r=>r.duels.map(d=>JSON.parse(d.cfg.campaignId)[2])))
const digest=createHash('sha256')
const stats=[],expired=[]
for(const r of [...a,...b]){
 assert.match(r.hash,/^[a-f0-9]{64}$/)
 digest.update(r.hash+'\n')
}
for(const r of b){
 let prior
 for(const d of r.duels){
  assert.ok(!seen.has(JSON.parse(d.cfg.campaignId)[2]))
  assert.ok(d.cfg.personal&&d.cfg.timing==='salient')
  for(const item of d.expired??[])expired.push({n:r.n,contract:r.difficulty,boss:d.cfg.boss,attempt:d.cfg.attempt,...item})
  const result=replay(d,'salient',prior)
  assert.equal(result.lines.length,d.spoken)
  prior=result.prior
  stats.push(result.stats)
 }
}
const normal=stats.filter(d=>d.turns>=7&&d.turns<=12),long=stats.filter(d=>d.turns>12)
const timing={normal:normal.length,boss:sum(normal,d=>d.boss),team:sum(normal,d=>d.hero),
 both:count(normal,d=>d.boss>=3&&d.hero>=1),pairs:count(normal,d=>d.pair),
 long:long.length,secondHalf:count(long,d=>d.mid),maxGap:Math.max(...long.map(d=>d.gap))}
const validation={...summary(b),timing,expired,contracts:Object.fromEntries(Object.entries(Object.groupBy(b,r=>r.difficulty))
 .map(([k,rs])=>[k,{routes:rs.length,entries:count(rs,r=>r.last==='done'),battles:sum(rs,r=>r.duels.length)}]))}
const combined=summary([...a,...b])
assert.equal(combined.events.pending-combined.events.settled,expired.length)
console.log(JSON.stringify({reference:data('client-results').reference,models,validation,combined,digest:digest.digest('hex')},null,1))
