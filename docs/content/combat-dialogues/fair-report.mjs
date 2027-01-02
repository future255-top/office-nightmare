import {readFileSync} from 'node:fs'
import {count,sum,freq} from './cohort.mjs'
import {bosses} from './roster.mjs'
import assert from 'node:assert/strict'
const folder=process.argv[2]
const read=f=>readFileSync(folder+'/'+f,'utf8').trim()
const modes=['home','day','extra2']
const cases=modes.flatMap(mode=>(mode==='day'?[0,12,24,36]:[0,12]).flatMap(i=>
 read('f'+mode+i).split('\n').map(l=>JSON.parse(l))))
assert.equal(cases.length,11630)
assert.equal(new Set(cases.map(r=>[r.mode,...r.index].join('/'))).size,cases.length)
const kinds=['noResponse','firstKO','weak','forced','limited','afterBlock','afterBlockKO','loop','newTarget','review','mismatch']
function describe(a){
 return {battles:a.length,tracked:sum(a,r=>r.tracked),changed:sum(a,r=>r.changed),outcome:freq(a.map(x=>x.outcome)),
  ...Object.fromEntries(kinds.map(k=>[k,count(a,r=>r.alerts[k])]))}
}
const examples={}
for(const kind of kinds){
 const flagged=cases.filter(x=>x.alerts[kind])
 examples[kind]=bosses.flatMap(b=>{
  const first=flagged.find(r=>r.boss===b)
  if(!first)return []
  const {mode,path,index,boss,attempt,turns,outcome,alerts}=first
  return [{mode,path,index,boss,attempt,turns,outcome,...{step:alerts[kind]}}]
 })
}
const openings=['day','extra2'].flatMap(mode=>JSON.parse(read('open'+mode)).map(x=>({mode,...x})))
const out={all:describe(cases),byMode:Object.fromEntries(modes.map(m=>[m,describe(cases.filter(x=>x.mode===m))])),
 byBoss:Object.fromEntries(bosses.map(b=>[b,describe(cases.filter(x=>x.boss===b))])),examples,openings}
assert.equal(out.all.firstKO,openings.length)
console.log(JSON.stringify(out,null,1))
