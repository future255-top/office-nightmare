// From local, paired JSONL output only. No campaign data shipped with the client.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {heroes,bosses,phases} from './roster.mjs'
import {strategies} from './timing.mjs'
const folder=process.argv[2]
const read=k=>readFileSync(join(folder,k),'utf8').trim().split('\n').map(l=>JSON.parse(l))
const total=(a,fn)=>a.reduce((s,x)=>s+Number(fn(x)),0)
function compare(k){
 const a=read('off'+k),b=read('on'+k)
 assert.equal(a.length,k==='X'?1:84)
 assert.equal(a.length,b.length)
 b.forEach(({stats,...data},i)=>{
  assert.deepEqual(data,a[i])
  assert.equal(stats.length,data.fights)
 })
 return b
}
const runs=[0,12,24,36].flatMap(compare)
assert.equal(new Set(runs.map(r=>[r.seed,r.rescue,r.rotate].join('/'))).size,336)
const extended=compare('X')[0]
const rows=runs.flatMap(r=>r.stats)
assert.equal(rows.length,5817)
const summary=(a,k='reserve')=>{
 const p=a.map(r=>r.policies[k])
 const late=a.filter(r=>r.phase===phases(r.boss)&&r.phase>1)
 return {n:a.length,boss:total(p,x=>x.boss),hero:total(p,x=>x.hero),pairs:total(p,x=>x.pair),
  atTarget:total(p,x=>x.boss>=3),withHero:total(p,x=>x.hero>0),final:late.length,
  voicedFinal:total(late,x=>x.policies[k].late>0)}
}
function timing(list){return Object.fromEntries(strategies.map(s=>[s,summary(list,s)]))}
const groups={whole:timing(rows),short:timing(rows.filter(x=>x.turns<7)),normal:timing(rows.filter(x=>x.turns>=7&&x.turns<=12)),
 long:timing(rows.filter(x=>x.turns>12)),extreme:timing(rows.filter(x=>x.turns>=40)),
 arch3:timing(rows.filter(x=>x.boss==='architect'&&x.phase===3))}
const byBoss=Object.fromEntries(bosses.map(id=>{
 const a=rows.filter(x=>x.boss===id)
 return [id,{...summary(a),retries:total(a,x=>x.attempt>1),wins:total(a,x=>x.outcome==='win'),powers:total(a,x=>x.events.powerUsed??0)}]
}))
const byHero=Object.fromEntries(heroes.map(id=>{
 const a=rows.filter(r=>r.party.includes(id))
 return [id,{present:a.length,spoke:total(a,x=>!!x.voices[id]),pair:total(a,x=>!!x.voices[id]?.startsWith('pair.'))}]
}))
const events={}
for(const row of rows)for(const [e,n] of Object.entries(row.events))events[e]=(events[e]??0)+n
const long=[...runs,extended].flatMap(x=>x.stats.filter(r=>r.turns>=40).map(r=>[x.seed,x.rescue,x.rotate,r.boss,r.attempt,r.turns,r.outcome,r.policies.reserve.last]))
assert.ok(long.some(r=>r[0]===50003&&r[5]===193))
console.log(JSON.stringify({reference:'a4e380060baed2c2f9fe1306241dfb81e5a72eb3',pairedCampaigns:runs.length,
 actions:total(runs,x=>x.actions),diagnostic:{fights:extended.fights,actions:extended.actions},groups,byBoss,byHero,events,long},null,2))
