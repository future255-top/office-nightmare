// Usage: node evidence.mjs steady.jsonl rotate.jsonl
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {bossAt,mandatory} from './campaign.mjs'
import {bosses} from './catalog.mjs'
const traces=process.argv.slice(2).flatMap(f=>readFileSync(f,'utf8').trim().split('\n').map(s=>JSON.parse(s)))
assert.equal(traces.length,168)
const rows=traces.flatMap(x=>x.rows.filter(r=>!r.limit))
for(const row of rows){
 const boss=bosses.find(b=>b.id===bossAt(row.stage))
 assert.equal(row.stage===10?11:row.stage===11?10:row.stage,row.boss)
 assert.ok(boss)
 assert.ok(!mandatory[row.stage]||row.team.includes(mandatory[row.stage]))
}
const win=rows.filter(r=>r.win)
const teams=new Set(rows.map(r=>[...r.team].sort().join(',')))
const count=fn=>rows.filter(fn).length
const matches={
 intact:count(r=>r.win&&r.life.every(Boolean)),noUlt:count(r=>r.win&&!r.ult),
 withUlt:count(r=>r.ult>0),pairs:count(r=>r.pairs>0),extra:count(r=>r.extra>0),
 secrets:count(r=>r.secret>0),wipe:count(r=>r.life.every(h=>!h)),
 meeting:count(r=>r.stage===7&&r.win&&r.turns<=5),
 finalHP:count(r=>r.stage===15&&r.win&&r.life.reduce((a,b)=>a+b)===1)
}
console.log(JSON.stringify({runs:traces.length,usable:rows.length,capped:traces.flatMap(x=>x.rows).length-rows.length,
 wins:win.length,bosses:new Set(win.map(r=>r.stage)).size,teams:teams.size,matches},null,2))
