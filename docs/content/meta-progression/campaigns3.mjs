import {series,replay} from './routes3.mjs'
import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
const totals={},seen=new Set(),routes={}
for(const run of series()){
 const id=[run.policy,run.seed,run.rescue].join('/')
 assert.ok(!seen.has(id))
 seen.add(id)
 const key=run.policy+'/'+run.rescue
 routes[key]=(routes[key]??0)+1
 const {stats}=replay(run)
 for(const [k,v] of Object.entries(stats))totals[k]=(totals[k]??0)+v
}
assert.equal(seen.size,336)
assert.equal(Object.keys(routes).length,14)
assert.ok(Object.values(routes).every(n=>n===24))
const result=JSON.stringify({campaigns:seen.size,routes,totals},null,2)+'\n'
console.log(result)
if(process.argv.includes('--record'))writeFileSync(process.env.ON_MP4==='1'?'campaigns4.json':'campaigns3.json',result)
else assert.equal(readFileSync(process.env.ON_MP4==='1'?'campaigns4.json':'campaigns3.json','utf8'),result)
