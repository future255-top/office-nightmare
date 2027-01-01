import {cohort,sum} from './cohort.mjs'
import {bench} from './bench.mjs'
import {bosses} from './roster.mjs'
import {risks} from './risk.mjs'
const [root,folder]=process.argv.slice(2)
const all=[...cohort(folder)]
const group={}
for(const boss of bosses){
 const tests=[]
 for(const x of all){
  let prior
  for(const r of x.rows.filter(r=>r.boss===boss)){
   tests.push(risks(r,prior))
   prior=r
  }
 }
 group[boss]={n:tests.length}
 for(const k of Object.keys(tests[0]))group[boss][k]=k==='maxStreak'?Math.max(...tests.map(t=>t[k])):sum(tests,t=>+t[k])
}
const b=await bench(root,'day',{extended:true})
const row=run=>run.rows.find(r=>r.boss==='architect'&&r.attempt===4)
const diag=[row(all.find(x=>x.i===8&&x.j===0)),row(b.run(8,0))].map(r=>({
 turns:r.turns,outcome:r.outcome,risks:risks(r),examples:[100,120].map(i=>r.actions[i-1]?.boss)}))
console.log(JSON.stringify({group,diag},null,1))
