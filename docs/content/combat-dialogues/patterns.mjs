import {cohort,count,freq,comparePrefix,resolved,ids} from './cohort.mjs'
import {bosses} from './roster.mjs'
const all=[...cohort(process.argv[2])]
const out={}
for(const boss of bosses){
 const rows=all.flatMap(x=>x.rows.filter(r=>r.boss===boss))
 const seq=rows.map(ids)
 const retry=[],control=[]
 for(const x of all){
  const list=x.rows.filter(r=>r.boss===boss)
  for(let i=1;i<list.length;i++)retry.push([ids(list[i-1]),ids(list[i])])
  const reroll=x.repeat.find(r=>r.boss===boss)
  if(reroll)control.push([ids(list[0]),ids(reroll)])
 }
 const actions=rows.flatMap(resolved)
 const windows=n=>seq.flatMap(xs=>xs.slice(n-1).map((_,i)=>xs.slice(i,i+n).join(' → ')))
 const openings=n=>freq(seq.filter(a=>a.length>=n).map(a=>a.slice(0,n).join(' → ')))
 const phases={}
 for(const phase of [1,2,3]){
  const steps=actions.filter(a=>a.phase===phase)
  if(!steps.length)continue
  const f=freq(steps.map(a=>a.id))
  const h=-Object.values(f).reduce((sum,n)=>sum+n/steps.length*Math.log2(n/steps.length),0)
  phases[phase]={freq:f,entropyBits:+h.toFixed(3),options:freq(steps.map(a=>a.option))}
 }
 const describe=pairs=>({pairs:pairs.length,sameLengthAndOrder:count(pairs,([a,b])=>a.join('/')===b.join('/')),
  first3:comparePrefix(pairs,3),first4:comparePrefix(pairs,4),first5:comparePrefix(pairs,5)})
 const adj=seq.flatMap(xs=>xs.slice(1).map((x,i)=>x===xs[i]))
 out[boss]={fights:rows.length,resolved:actions.length,phases,attacks:freq(actions.map(a=>a.id)),
  sequences:new Set(seq.map(x=>x.join('/'))).size,adjacent:[adj.filter(Boolean).length,adj.length],
  mostCommon:Object.entries(freq(windows(3))).slice(0,3),
  opening:[3,4,5].map(n=>{const f=openings(n);return [n,Object.keys(f).length,Object.values(f)[0]??0,count(seq,a=>a.length>=n)]}),
  retry:describe(retry),reroll:describe(control)}
}
console.log(JSON.stringify(out,null,1))
