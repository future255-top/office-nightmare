import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {cases} from './measure.mjs'

const ids=['average','defender','retry']
const row=()=>({n:0,win:0,gained:0,lost:0,attempts:0,retries:0,turns:0,wonTurns:0,played:{},cleared:{},active:{},byRescue:{}})
const empty=()=>Object.fromEntries(ids.map(s=>[s,[row(),row(),row(),row()]]))
function tally(a,r,control){
 a.n++;a.win+=Number(r.complete)
 a.gained+=Number(r.complete&&!control.complete)
 a.lost+=Number(!r.complete&&control.complete)
 a.attempts+=r.rows.length
 const rescue=r.plan.rescue
 const group=a.byRescue[rescue]??={n:0,win:0}
 group.n++;group.win+=Number(r.complete)
 let boss=1,attempt=1
 for(const t of r.rows){
  assert.ok(['win','loss','draw','incomplete'].includes(t.outcome))
  assert.equal(t.boss,boss);assert.equal(t.attempt,attempt)
  if(t.outcome==='incomplete')a.incomplete=(a.incomplete??0)+1
  if(t.attempt>1)a.retries++
  if(t.attempt===1)a.played[boss]=(a.played[boss]??0)+1
  if(t.boss>2){
   assert.ok(t.selected.length<=r.plan.capacity)
   for(const id of t.activated){
    assert.ok(t.selected.includes(id));a.active[id]=(a.active[id]??0)+1
   }
  }
  if(t.outcome==='win'){
   a.cleared[boss]=(a.cleared[boss]??0)+1
   boss++;attempt=1
  }else attempt++
  a.turns+=t.turns
  if(r.complete)a.wonTurns+=t.turns
 }
 assert.equal(r.complete,boss===11)
}
export function summarize(batches){
 const all=empty(),samples=[empty(),empty()],index=[],examples={}
 const rows=new Map()
 for(const d of batches){
  const {seed,rescue}=d[0].plan
  const key=seed+'/'+rescue
  assert.ok(!rows.has(key));rows.set(key,d)
 }
 assert.equal(rows.size,cases.length)
 for(const {seed,rescue} of cases){
  const k=seed+'/'+rescue,series=rows.get(k)
  assert.equal(series.length,12)
  index.push([k,createHash('sha256').update(JSON.stringify(series)).digest('hex')])
  for(const [i,r] of series.entries()){
   const policy=ids[Math.floor(i/4)],capacity=i%4,control=series[i-capacity]
   assert.deepEqual(r.plan,{seed,rescue,policy,capacity})
   tally(all[policy][capacity],r,control)
   tally(samples[Number(seed>10000)][policy][capacity],r,control)
   if(r.complete!==control.complete){
    const type=r.complete?'won':'lost'
    const id=policy+'/'+capacity+'/'+type
    const was=control.rows.at(-1),now=r.rows.at(-1)
    examples[id]??={seed,rescue,previous:[was.boss,was.outcome],now:[now.boss,now.outcome]}
   }
  }
 }
 return {all,samples,examples,index}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const files=process.argv.slice(2)
 const data=files.flatMap(f=>readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l)))
 console.log(JSON.stringify(summarize(data)))
}
