import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
const cwd=fileURLToPath(new URL('.',import.meta.url))
const exec=promisify(execFile)
const words=text=>text.match(/[\p{L}\p{N}]+(?:[.,-][\p{L}\p{N}]+)*/gu)?.length??0
const scenes=['12.1a','12.1b','13a','13b']
const required=['meeting-settled','firewall-open','firewall-retry','firewall-prize','firewall-settled','auditor-open','hex-objection','auditor-retry','auditor-settled','return-room2','replay-settled','write-failed','duplicate-confirm']
function reduce(r){
 const {read,pages,trace,prep,reserve,...summary}=r
 assert.equal(r.phase,'auditorDone')
 assert.ok(r.teams[2].includes('hex'))
 assert.ok(!r.teams[2].includes(reserve.hero))
 const direct=read.filter(t=>t.leg==='main')
 assert.deepEqual(direct.filter(t=>t.kind==='story').map(t=>t.id),scenes)
 assert.equal(new Set(direct.map(t=>t.id)).size,direct.length)
 assert.ok(!read.some(t=>t.leg==='replay'&&t.kind==='story'))
 const stories=direct.filter(t=>t.kind==='story').flatMap(t=>t.lines)
 assert.ok(stories.indexOf('Áno.')<stories.indexOf('A chcem, aby pri ďalších dverách stál práve on.'))
 assert.ok(stories.indexOf('ZAZNAMENANÉ CHYBY – 0')<stories.indexOf('POČET PRESKÚMANÝCH ROZHODNUTÍ – 0'))
 const tips=direct.filter(t=>t.kind==='lesson')
 assert.ok(tips.every(t=>pages[t.id]===t.lines[0]))
 if(r.first==='Elixir'){
  assert.ok(required.every(c=>trace.some(t=>t.caseId===c)))
  assert.ok(r.branch.endsWith('-B'))
 }
 assert.ok(trace.every(t=>t.seed===47&&t.slot===1&&t.difficulty===r.difficulty&&t.revision===r.prefix+t.step&&
  t.committed===!['write-failed','duplicate-confirm'].includes(t.caseId)&&t.owner==='KS'&&t.eventId&&t.routeId))
 const count=lines=>words(lines.join(' '))
 const reading={story:count(stories),lessons:count(tips.flatMap(t=>t.lines)),allPages:count(Object.values(pages)),
  preview:words(prep),reserve:words(reserve.text),replay8:r.first==='Elixir'?count(read.filter(t=>t.leg==='replay').flatMap(t=>t.lines)):null}
 return {...summary,reserve:[reserve.hero,reserve.key],reading,ids:Object.keys(pages),
  transcript:createHash('sha256').update(JSON.stringify([read,pages,prep,reserve])).digest('hex')}
}
export function collect(rows){
 assert.equal(rows.length,21)
 assert.equal(new Set(rows.map(r=>r.difficulty+'/'+r.first)).size,21)
 assert.ok(rows.some(r=>r.branch.endsWith('-A')))
 const trace=rows.flatMap(r=>r.trace)
 assert.equal(new Set(trace.map(t=>t.eventId)).size,trace.length)
 const byRoute=new Map()
 for(const t of trace){
  assert.ok(t.step>=(byRoute.get(t.routeId)??0))
  byRoute.set(t.routeId,t.step)
 }
 return {rows:rows.map(reduce),trace}
}
export async function play(queue,log=false){
 const rows=[],failed=[]
 async function worker(){
  while(queue.length){
   const n=queue.shift(),args=['route7.mjs',String(Math.floor(n/7)),String(n%7)]
   try{
    const {stdout}=await exec(process.execPath,args,{cwd})
    const row=JSON.parse(stdout)
    reduce(row)
    if(log)console.log(JSON.stringify({n,row}))
    rows[n]=row
    console.error('OK',n,row.phase)
   }catch(e){failed.push(n);console.error(n,e.stderr?.slice(-1400)??e.message)}
  }
 }
 await Promise.all(Array.from({length:4},worker))
 assert.deepEqual(failed,[])
 return rows
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const queue=[0,7,14,...Array.from({length:21},(_,i)=>i).filter(i=>i%7)]
 const {rows,trace}=collect(await play(queue))
 const read=f=>readFileSync(new URL(f,import.meta.url),'utf8').trim()
 assert.deepEqual(rows,JSON.parse(read('routes7.json')))
 assert.deepEqual(trace,read('trace7.jsonl').split('\n').map(l=>JSON.parse(l)))
 console.log('KS83',rows.length,'/',rows.length,'trace',trace.length)
}
