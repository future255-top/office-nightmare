import {readFileSync} from 'node:fs'
import {deserialize} from 'node:v8'
export function* cohort(folder,mode='day',indices=Array.from({length:48},(_,i)=>i),js=[0,1,2,3,4,5,6]){
 for(const i of indices)for(const j of js){
  const key=folder+'/'+mode+'-'+i+'-'+j
  const run=JSON.parse(readFileSync(key+'.json'))
  yield {...run,i,j,inputs:()=>deserialize(readFileSync(key+'.bin'))}
 }
}
export const count=(xs,ok)=>xs.filter(ok).length
export const sum=(xs,f)=>xs.reduce((a,b)=>a+f(b),0)
export function freq(xs){
 const m=new Map()
 for(const x of xs)m.set(x,(m.get(x)??0)+1)
 return Object.fromEntries([...m.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'sk')))
}
export const resolved=row=>row.actions.filter(a=>a.f&&a.id!=='príprava')
export const ids=r=>resolved(r).map(a=>a.id)
export function comparePrefix(pairs,n){
 const eligible=pairs.filter(([a,b])=>Math.min(a.length,b.length)>=n)
 return [count(eligible,([a,b])=>a.slice(0,n).join('/')===b.slice(0,n).join('/')),eligible.length]
}
