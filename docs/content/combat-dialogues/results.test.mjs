import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {bosses,heroes} from './roster.mjs'
import {strategies} from './timing.mjs'
const r=JSON.parse(readFileSync(new URL('results.json',import.meta.url)))
const sum=(list,field)=>list.reduce((a,x)=>a+x[field],0)
test('BD16 · aggregate invariants on the paired D5 sample',()=>{
 const b=Object.values(r.byBoss),h=Object.values(r.byHero)
 assert.deepEqual(Object.keys(r.byBoss),bosses)
 assert.deepEqual(Object.keys(r.byHero),heroes)
 assert.equal(r.pairedCampaigns,336)
 assert.equal(sum(b,'n'),5817)
 assert.equal(sum(h,'present'),5817*3)
 assert.equal(sum(h,'spoke'),sum(b,'hero'))
 assert.equal(sum(h,'pair'),sum(b,'pairs')*2)
 assert.equal(sum(b,'retries'),r.events.retry)
 assert.equal(sum(b,'wins'),5040)
 assert.ok(h.every(x=>x.spoke>0&&x.spoke<=x.present))
 for(const s of strategies){
  assert.equal(sum(['short','normal','long'].map(k=>r.groups[k][s]),'n'),5817)
  const x=r.groups.normal[s]
  assert.ok(x.boss<=4*x.n&&x.hero<=2*x.n&&x.pairs<=x.n)
 }
 assert.equal(r.groups.extreme.reserve.n,11)
 assert.ok(r.long.some(x=>x[0]===50003&&x[5]===120&&x[6]==='quit'))
 assert.ok(r.long.some(x=>x[0]===50003&&x[5]===193&&x[6]==='win'))
 for(const event of ['triple','ultimate','break','saved','alone','down','turnaround','powerUsed','denied','heavy','narrow','phase','blocked','loss','retry','support','interrupted'])
  assert.ok(r.events[event]>0,event)
})
