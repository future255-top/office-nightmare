import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {common,receipts} from './fixtures5.mjs'
import {config5,encounter5} from './encounter5.mjs'
import {groupForLine} from './voice-history.mjs'
export const modes=['off','salient','reserve']
const group=t=>t<7?'short':t>12?'long':'normal'
export function observer(entry,timing,seed=47){
 const cfg=config5(entry,{run:'measure',seed,timing:timing==='off'?'salient':timing})
 const g=timing==='off'?null:encounter5(cfg)
 const events=[],seen=new Set()
 let boss=0,team=0,pairs=0,last=0,gap=null,repeated=0
 function take(r){
  if(!g)return []
  const a=g.accept(r)
  assert.ok(a,JSON.stringify([cfg.boss,r.offset,g.status()]))
  const lines=Array.from({length:a.count},()=>g.next(a.view))
  assert.equal(g.next(a.view),null)
  assert.equal(g.accept(r),null)
  assert.equal(g.accept({...r,source:'preview',offset:r.offset+1}),null)
  assert.ok(lines.length<=2)
  if(lines.length){
   const {turn}=a.view
   if(last)gap=Math.min(gap??Infinity,turn-last)
   last=turn
   const groups=new Set()
   for(const l of lines){
    assert.ok(l.speaker===cfg.boss||a.view.alive.includes(l.speaker))
    if(l.speaker===cfg.boss)boss++
    else team++
    const x=groupForLine(l.id)
    if(groups.has(x.id))continue
    groups.add(x.id)
    if(x.kind==='pair')pairs++
    const meaning=[x.cue??x.mechanic??x.event,x.event==='denied'?'denied':'',...x.lines.map(y=>y.speaker).sort()].join('/')
    if(seen.has(meaning))repeated++
    seen.add(meaning)
   }
   events.push([r.offset,turn,lines.map(l=>l.id)])
  }
  assert.ok(boss<=4&&team<=2&&pairs<=1&&(gap===null||gap>=2))
  return lines
 }
 function finish(r){
  const h=r.after.battle,turns=r.before?.battle.heroes.turn??h.heroes.turn
  return {stage:r.stage,contract:r.contract,timing,turns,length:group(turns),outcome:h.outcome,
   boss,team,pairs,gap,repeated,events}
 }
 return {take,finish}
}
export function measure(rs,timing,seed){
 const m=observer(rs[0],timing,seed)
 rs.forEach(m.take)
 return m.finish(rs.at(-1))
}
export function summarize(rows){
 const n=rows.length
 assert.ok(n)
 const sum=k=>rows.reduce((s,x)=>s+x[k],0)
 const gaps=rows.map(x=>x.gap).filter(Number.isInteger)
 const bins=[0,0,0,0]
 for(const r of rows)bins[r.boss===0?0:r.boss<=2?1:r.boss<=4?2:3]++
 return {n,bins,boss:sum('boss'),team:sum('team'),pairs:sum('pairs'),minGap:gaps.length?Math.min(...gaps):null,
  repeated:sum('repeated'),wins:rows.filter(r=>r.outcome==='win').length}
}
export function compare(rows){
 const groupBy=f=>Object.fromEntries([...new Set(rows.map(f))].sort().map(k=>[k,summarize(rows.filter(r=>f(r)===k))]))
 return {modes:groupBy(r=>r.timing),duration:groupBy(r=>[r.timing,r.length].join('/')),
  stage:groupBy(r=>[r.timing,r.stage].join('/')),cells:groupBy(r=>[r.timing,r.stage,r.contract,r.length].join('/'))}
}
export function tuning(){
 return common().flatMap(x=>x.battles.flatMap(d=>modes.map(k=>measure(receipts(x,d),k))))
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const rows=tuning()
 console.log(JSON.stringify({comparison:compare(rows),rows}))
}
