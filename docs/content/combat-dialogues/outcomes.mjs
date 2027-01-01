import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {styles,modes} from './variants.mjs'
import {bosses} from './roster.mjs'
import {sum,count} from './cohort.mjs'
export function records(folder,parts){
 const seen=new Set()
 const rows=parts.flatMap(p=>readFileSync(folder+'/v'+p,'utf8').trim().split('\n').map(l=>JSON.parse(l)))
 for(const [id,style,boss,tests] of rows){
  const key=[id,style,boss].join('/')
  assert.ok(!seen.has(key),key)
  seen.add(key)
  assert.ok(bosses.includes(boss)&&tests.length===4)
 }
 return rows
}
export function summarize(rows){
 return Object.fromEntries(modes.map((k,i)=>{
  const runs=rows.map(r=>r[3][i])
  return [k,{n:runs.length,wins:count(runs,x=>x[0]==='win'),limits:count(runs,x=>x[0]==='limit'),
   turns:sum(runs,x=>x[1]),changedRolls:sum(runs,x=>x[2]),ult:sum(runs,x=>x[3]),pairs:sum(runs,x=>x[4]),
   sequencesChanged:sum(runs,x=>x[5]),
   gained:count(rows,r=>r[3][0][0]!=='win'&&r[3][i][0]==='win'),
   lost:count(rows,r=>r[3][0][0]==='win'&&r[3][i][0]!=='win')}]
 }))
}
export const splitBoss=rows=>Object.fromEntries(bosses.map(b=>[b,summarize(rows.filter(r=>r[2]===b))]))
export function styleReport(folder){
 const rows=records(folder,['day-s0','day-s1','day-s2','day-s3'])
 return Object.fromEntries(styles.map(s=>{
  const selected=rows.filter(r=>r[1]===s)
  assert.equal(selected.length,210)
  return [s,{all:summarize(selected),winsByBoss:Object.fromEntries(Object.entries(splitBoss(selected)).map(([b,v])=>[b,modes.map(k=>v[k].wins)]))}]
 }))
}
