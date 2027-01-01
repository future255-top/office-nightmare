import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {probe} from './reward-probe.mjs'
import {contrast,rewardStudy} from './rewards.mjs'

test('B8.2i · every achieved stop keeps one team, maps swaps by slot and verifies the actual baseline',()=>{
 const path=probe(47,'elixir')
 assert.ok(path.completed)
 assert.deepEqual(path.stops.map(s=>s.boss),[3,4,5,6,7,8,9,10])
 const kitchen=path.stops[1]
 assert.deepEqual(kitchen.counts,{teams:20,needsRest:16,noWinner:1,noRankI:0,withCards:3})
 assert.deepEqual(kitchen.primary.rows.map(r=>[r.prize,r.outcome,r.hp]),
  [['heal','loss',0],['+v','win',4],['+A','loss',0]])
 assert.equal(path.stops[2].primary.rows.length,14)
 assert.equal(path.stops[2].counts.noWinner,4)
 assert.equal(path.stops[5].counts.noWinner,35)
 assert.equal(path.stops[5].reserve.team.includes('nox'),true)
 assert.deepEqual(path.stops.at(-1).primary.rows.map(r=>r.prize),['heal'])
 for(const {primary,reserve} of path.stops){
  for(const branch of [primary,reserve].filter(Boolean)){
   assert.equal(new Set(branch.rows.map(r=>r.prize)).size,branch.rows.length)
   for(const r of branch.rows){
    if(r.exposure?.[2])assert.deepEqual(r.exposure,[true,true,true])
   }
  }
 }
})

test('B8.2i · empty intervals, duplicate seeds, incomplete rows and two-way changes stay distinct',()=>{
 assert.throws(()=>rewardStudy({a:[],b:[2]}))
 assert.throws(()=>rewardStudy({a:[1],b:[1]}))
 const win={outcome:'win',hp:5,start:85,turns:9}
 const lose={outcome:'loss',hp:0,start:75,turns:3}
 const tally={}
 contrast(tally,win,{...win,start:79,hp:3,turns:6})
 contrast(tally,lose,win)
 contrast(tally,win,lose)
 contrast(tally,win,{outcome:'incomplete'})
 assert.deepEqual(tally,{pairs:3,both:1,gain:1,lost:1,hp:-2,startHp:-6,turns:-3,excluded:1})
})

test('B8.2i · every alternative has one reference in its own arm and censored pairs remain visible',()=>{
 const report=JSON.parse(readFileSync(new URL('./rewards.json',import.meta.url)))
 for(const sample of Object.values(report.samples)){
  assert.equal(sample.paths,sample.seeds.length*7)
  for(const stage of Object.values(sample.bosses)){
   assert.equal(stage.teams,stage.needsRest+stage.noWinner+stage.noRankI+stage.withCards)
   for(const g of [stage.primary,stage.reserve].filter(Boolean)){
    const variants=[g.II,g.NEW,g.heal,g.none].filter(Boolean)
    const n=variants.reduce((sum,c)=>sum+c.n,0)
    assert.equal(g.teams,g.base.n)
    const a=g.alternatives??{}
    assert.equal(n,g.teams+(a.pairs??0)+(a.excluded??0))
    assert.equal(a.pairs??0,(a.gain??0)+(a.lost??0)+(a.both??0)+(a.neither??0))
    assert.equal(g.III,undefined)
    for(const c of variants){
     assert.equal(c.n,(c.win??0)+(c.loss??0)+(c.draw??0)+(c.incomplete??0))
     if(c.used!==undefined)assert.ok(c.used<=c.offered&&c.offered<=c.seen&&c.seen<=c.n)
    }
   }
  }
 }
})

test('B8.2i · a depleted reward differs from a forced rest or changing the whole team',()=>{
 const path=probe(1,'elixir')
 const meeting=path.stops.find(s=>s.boss===7)
 assert.deepEqual(meeting.counts,{teams:84,needsRest:49,noWinner:20,noRankI:15,withCards:0})
 assert.deepEqual(meeting.primary.rows.map(r=>r.prize),['heal'])
 const auditor=path.stops.find(s=>s.boss===8)
 assert.deepEqual(auditor.counts,{teams:120,needsRest:0,noWinner:35,noRankI:21,withCards:64})
 const results=auditor.primary.rows.filter(r=>['+a','+p'].includes(r.prize))
 assert.deepEqual(results.map(r=>[r.prize,r.start,r.outcome,r.hp,r.turns]),
  [['+a',72,'loss',0,8],['+p',72,'win',2,10]])
})
