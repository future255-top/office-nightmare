import {readFileSync} from 'node:fs'
import {freq,count,sum} from './cohort.mjs'
import assert from 'node:assert/strict'
export function clients(folder){
 const runs=[0,18,36,54].flatMap(i=>JSON.parse(readFileSync(folder+'/client'+i)))
 assert.equal(runs.length,216)
 assert.equal(new Set(runs.map(r=>r.difficulty+'/'+r.n)).size,216)
 return runs
}
export function summary(runs){
 const duels=runs.flatMap(x=>x.duels),keeper=duels.filter(d=>d.cfg.boss==='keeper')
 const keys=new Set(duels.flatMap(x=>Object.keys(x.counts)))
 return {routes:runs.length,done:count(runs,x=>x.last==='done'),battles:duels.length,
  actions:sum(runs,x=>x.frames),previews:sum(duels,x=>x.previews),spoken:sum(duels,x=>x.spoken),
  keeperTeams:freq(keeper.map(d=>String(d.team))),swaps:count(keeper,d=>d.cfg.attempt===1&&Number.isInteger(d.exchange)),
  aid:freq(duels.map(d=>d.aid)),result:freq(duels.map(d=>d.cfg.boss+'/'+d.result)),
  events:Object.fromEntries([...keys].sort().map(k=>[k,sum(duels,x=>x.counts[k]??0)]))}
}
