import {readFileSync} from 'node:fs'
import {experiments} from './timing.mjs'
import {sum,freq} from './cohort.mjs'
import assert from 'node:assert/strict'
const folder=process.argv[2]
function read(k){
 const readPart=prefix=>readFileSync(folder+'/'+prefix+k,'utf8').trim().split('\n').map(l=>JSON.parse(l))
 const newer=readPart('t'),old=readPart('b')
 assert.equal(newer.length,old.length)
 for(const [i,x] of newer.entries()){
  const {rows,...a}=x,{rows:original,...b}=old[i]
  assert.deepEqual(a,b)
  assert.equal(rows.length,original.length)
  rows.forEach((v,j)=>{
   assert.equal(original[j].id,v.id)
   assert.equal(original[j].turns,v.turns)
   v.results.bd18=original[j].results.bd18
  })
 }
 return newer
}
const runs=[0,12,24,36].flatMap(read)
const diagnostic=read('X')[0]
assert.equal(diagnostic.hash,'686068b9676588a486488caa8fbbfc63a57b69caefe5dc0bcf4663d3e62b1764')
assert.equal(new Set(runs.map(x=>[x.n,x.j].join('/'))).size,336)
const rows=runs.flatMap(x=>x.rows)
assert.equal(new Set(rows.map(r=>r.id)).size,5817)
const names=['bd18','reserve',...experiments]
function group(rows){
 return Object.fromEntries(names.map(k=>{
  const a=rows.map(x=>x.results[k])
  const gaps=a.map(x=>x.gap).sort((a,b)=>a-b)
  return [k,{n:a.length,boss:sum(a,r=>r.boss),hero:sum(a,r=>r.hero),
   target:sum(a,r=>Number(r.boss>=3)),pair:sum(a,r=>r.pair),
   meanGap:sum(a,r=>r.gap)/a.length,p95:gaps[Math.ceil(.95*a.length)-1],
   max:gaps.at(-1),meanTail:sum(a,r=>r.tail)/a.length}]
 }))
}
const result={
 campaigns:runs.length,steps:sum(runs,x=>x.actions),all:group(rows),
 normal:group(rows.filter(r=>r.turns>=7&&r.turns<=12)),
 short:group(rows.filter(r=>r.turns<7)),long:group(rows.filter(r=>r.turns>12)),
 extreme:group(rows.filter(r=>r.turns>=40)),
 rewards:freq(rows.flatMap(r=>r.receipts.map(String))),mechanics:freq(rows.flatMap(r=>r.mechanics)),
 extras:Object.fromEntries(['alone','secondMiss','support'].map(k=>[k,sum(rows,r=>r.extras[k]??0)])),
 details:[...rows,...diagnostic.rows].filter(r=>r.turns>=40).map(({id,turns,results})=>({id,turns,results}))
}
assert.equal(result.normal.bd18.pair,35)
assert.equal(result.normal.bd18.n,4414)
console.log(JSON.stringify(result,null,1))
