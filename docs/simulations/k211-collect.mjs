import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cases} from './k211-loan.mjs'
const folder=process.argv[2]
const csv=(rows,file)=>writeFileSync(folder+'/'+file,[Object.keys(rows[0]),...rows.map(Object.values)].map(cols=>cols.join(',')).join('\n')+'\n')
const stats=[],pairs=[],examples=[]
for(const name of Object.keys(cases)){
 const reports=[0,60000].map(offset=>JSON.parse(readFileSync(folder+'/'+name+'-'+offset+'.json','utf8')))
 for(const r of reports){
  assert.equal(r.stats.length,6)
  assert(r.stats.every(row=>row.n===500&&row.name===name))
  stats.push(...r.stats);pairs.push(r.pairs)
 }
 const add=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,k==='offset'?'all':typeof a[k]==='number'?a[k]+b[k]:a[k]]))
 const total=reports[0].stats.map((r,i)=>add(r,reports[1].stats[i]))
 stats.push(...total);pairs.push(add(...reports.map(r=>r.pairs)))
 const [never,first,always,,select]=total
 console.log(name, [never,first,always,select].map(r=>[r.wins,r.intact].join('/')).join(' '), select.uses+'/'+select.seen)
 if(name==='KeeperI'||name==='KeeperII'){
  for(const r of reports){
   assert(r.stats[4].intact>Math.max(r.stats[1].intact,r.stats[2].intact))
   assert(r.pairs.forcedLoss>0)
  }
  examples.push({name,...reports[0].examples})
 }
}
csv(stats,'k211-strategy.csv');csv(pairs,'k211-pairs.csv')
writeFileSync(folder+'/k211-cases.json',JSON.stringify(examples,null,2)+'\n')
