import assert from 'node:assert/strict'
import {clients} from './client-data.mjs'
import {dialogueBridge} from './safe.mjs'
import {confirmedLiveFrame} from './events.mjs'
import {count,sum} from './cohort.mjs'

export function replay(d,timing,prior,seed=d.cfg.seed){
 const cfg={...d.cfg,seed,timing:timing==='bd18'?'reserve':timing,liveEvents:timing!=='bd18'}
 const bridge=dialogueBridge(cfg,prior)
 const lines=[],windows=[]
 for(const packet of d.packets){
  const n=bridge.accept(packet)
  assert.equal(bridge.status().fault,null)
  if(!n)continue
  const view={...confirmedLiveFrame(cfg,packet),party:cfg.party}
  assert.ok(!windows.length||view.turn-windows.at(-1)>=2)
  windows.push(view.turn)
  for(let i=0;i<n;i++){
   const line=bridge.next(view)
   assert.ok(line)
   lines.push({...line,turn:view.turn})
  }
 }
 const boss=count(lines,l=>l.speaker===cfg.boss)
 const hero=lines.length-boss
 const pair=Number(lines.some(l=>l.id.startsWith('pair.')))
 assert.ok(boss<=4&&hero<=2)
 const gap=Math.max(...[...windows,d.turns+1].map((t,i)=>t-(windows[i-1]??0)-1))
 return {lines,prior:bridge.memory(),stats:{boss,hero,pair,gap,tail:d.turns-(windows.at(-1)??0),
   turns:d.turns,mid:windows.some(t=>t>d.turns/2)}}
}
function describe(list){
 return {n:list.length,boss:sum(list,x=>x.boss),hero:sum(list,x=>x.hero),pair:sum(list,x=>x.pair),
  both:count(list,x=>x.boss>=3&&x.hero>=1),secondHalf:count(list,x=>x.mid),
  gap:sum(list,x=>x.gap),maxGap:Math.max(...list.map(x=>x.gap)),tail:sum(list,x=>x.tail)}
}
export function compareTiming(folder){
 const runs=clients(folder),out={}
 for(const mode of ['bd18','adaptive','salient']){
  const rows=[]
  for(const x of runs){
   let prior
   for(const d of x.duels){
    const res=replay(d,mode,prior)
    rows.push(res.stats)
    prior=res.prior
   }
  }
  out[mode]={all:describe(rows),normal:describe(rows.filter(d=>d.turns>=7&&d.turns<=12)),
   short:describe(rows.filter(d=>d.turns<7)),long:describe(rows.filter(d=>d.turns>12))}
 }
 return out
}
