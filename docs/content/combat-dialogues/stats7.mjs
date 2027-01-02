import assert from 'node:assert/strict'
import {load,save} from './fixtures7.mjs'
const indices=[0,1,2],rows=indices.flatMap(i=>load('samples'+i))
const sum=(a,k)=>a.reduce((n,r)=>n+r[k],0)
const count=(a,fn)=>a.filter(fn).length
const catalog=(a,fn)=>{
 const d={}
 for(const r of a)for(const k of fn(r))d[k]=(d[k]??0)+1
 return d
}
const aggregate=(a,k)=>{
 const d={}
 for(const r of a)for(const [id,n] of Object.entries(r[k]))d[id]=(d[id]??0)+n
 return d
}
export const bucket=t=>t<7?'short':t<=12?'normal':'long'
const personal=r=>r.teamLines>=1&&r.teamLines<=2
const correct=r=>r.boss>=3&&r.boss<=4
const teamKeys=a=>new Set(a.map(r=>r.team.join())).size
export function report7(a){
 return {runs:a.length,teams:teamKeys(a),steps:sum(a,'steps'),won:count(a,r=>r.outcome==='win'),
  boss:sum(a,'boss'),heroes:sum(a,'teamLines'),bossTarget:count(a,correct),teamTarget:count(a,personal),
  both:count(a,r=>correct(r)&&personal(r)),noTeam:count(a,r=>r.teamLines===0),
  silent:count(a,r=>!r.log.length),maxSilence:Math.max(0,...a.map(r=>r.quiet)),
  pairs:sum(a,'pairs'),duplicateText:sum(a,'duplicateText'),duplicateMeaning:sum(a,'duplicateMeaning')}
}
function summary(stage){
 const all=rows.filter(r=>r.stage===stage)
 const timing=indices.flatMap(i=>load('times'+i)[stage]).sort((a,b)=>a-b)
 const q=p=>+timing[Math.floor((timing.length-1)*p)].toFixed(3)
 assert.equal(timing.length,sum(all,'steps'))
 console.log('µs',stage,timing.length,q(.5),q(.95),q(.99),q(1))
 const groups=Object.fromEntries(['short','normal','long'].map(k=>[k,report7(all.filter(r=>bucket(r.turns)===k))]))
 const actual=new Set(all.map(r=>JSON.stringify([r.i,r.team,r.hand,r.line])))
 const accepted=all.filter(r=>r.events.accepted)
 const declined=all.filter(r=>r.outcome==='win'&&r.events.declined&&!r.events.accepted)
 const min=all.toSorted((x,y)=>x.turns-y.turns)[0]
 const worst=all.toSorted((x,y)=>y.quiet-x.quiet||y.turns-x.turns)[0]
 const thin=all.filter(r=>!personal(r)&&bucket(r.turns)==='normal').toSorted((x,y)=>y.turns-x.turns)[0]
 const ref=r=>r&&({i:r.i,seed:r.seed,team:r.team,turns:r.turns,quiet:r.quiet,outcome:r.outcome,lines:r.log.map(l=>[l.turn,l.meaning])})
 return {all:report7(all),unique:actual.size,groups,contracts:indices.map(i=>report7(all.filter(r=>r.i===i))),
  accepted:accepted.length,wonDeclined:declined.length,wonWithout:count(all,r=>r.outcome==='win'&&!r.events.accepted),
  worst:ref(worst),shortest:ref(min),thin:ref(thin),attacks:aggregate(all,'attacks'),events:aggregate(all,'events'),
  speakers:catalog(all,r=>r.speakers),meaning:catalog(all,r=>r.meanings),reasons:aggregate(all,'reasons')}
}
const report={8:summary(8),9:summary(9)}
for(const data of Object.values(report))console.log(data.all,data.groups.normal)
save('validation7',report)
