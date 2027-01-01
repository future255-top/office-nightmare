import {cohort,count,sum} from './cohort.mjs'
import {records,summarize,splitBoss} from './outcomes.mjs'
import {bosses} from './roster.mjs'
import assert from 'node:assert/strict'
const folder=process.argv[2]
const data={}
let routeKeys,common
for(const [mode,hp,force] of [['home',90,85],['day',100,100],['extra2',103,105]]){
 const campaigns=[...cohort(folder+'/out',mode,Array.from({length:24},(_,i)=>i))]
 const routes=campaigns.map(x=>x.id)
 assert.equal(new Set(routes).size,168)
 routeKeys??=routes
 assert.deepEqual(routes,routeKeys)
 const rows=campaigns.flatMap(x=>x.rows)
 const group=list=>({n:list.length,wins:count(list,r=>r.outcome==='win'),limits:count(list,r=>r.outcome==='limit'),
  retries:count(list,r=>r.attempt>1),turns:sum(list,r=>r.turns)})
 const tests=records(folder,[mode+'-0',mode+'-1'])
 const keys=tests.map(([id,,b])=>id+'/'+b)
 common=common?common.filter(x=>keys.includes(x)):keys
 for(const [id,style,b,runs] of tests){
  const first=campaigns.find(x=>x.id===id).rows.find(r=>r.boss===b&&r.attempt===1)
  assert.equal(style,null)
  assert.deepEqual(runs[0],[first.outcome,first.turns,0,first.ult,first.pairs,0])
  for(const [outcome,turns] of runs){
   assert.ok(['win','loss','limit','draw'].includes(outcome))
   assert.ok(turns>0)
  }
 }
 data[mode]={hp,force,campaigns:routes.length,
  cleared:count(campaigns,c=>c.rows.some(r=>r.boss==='architect'&&r.outcome==='win')),
  natural:group(rows),naturalByBoss:Object.fromEntries(bosses.map(b=>[b,group(rows.filter(r=>r.boss===b))])),
  all:summarize(tests),byBoss:splitBoss(tests)}
}
console.log(JSON.stringify({commonRouteBoss:common.length,data},null,1))
