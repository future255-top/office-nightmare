import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {choose as b7Auditor} from '../b7-auditor-cards-check.mjs'
import {campaign} from './paths.mjs'
import {models} from './models.mjs'
import {chooseTactic} from './tactics-play.mjs'
import {tacticsPath} from './tactics-probe.mjs'
import {paired,tacticsStudy} from './tactics.mjs'

test('B8.2j · two targets, fixed starting boards and legal no-reward variants',()=>{
 const stops=tacticsPath(1,'elixir').stops
 assert.deepEqual(stops.map(g=>g.boss),[4,5,6,7,8])
 const main=stops[0].runs[0]
 assert.deepEqual(main.rows.slice(0,3).map(r=>[r.outcome,r.turns]),
  [['loss',11],['win',10],['win',10]])
 for(const {boss,runs} of stops.filter(s=>s.boss===5||s.boss===8)){
  const a=runs.find(r=>r.arm==='replaced'),b=runs.find(r=>r.arm==='oneWinner')
  assert.deepEqual(a.team.slice(0,2),b.team.slice(0,2))
  assert.deepEqual(a.deck.slice(0,6),b.deck.slice(0,6))
  assert.deepEqual(a.life.slice(0,2),b.life.slice(0,2))
  assert.equal(a.reward,null)
  assert.ok(b.reward)
  if(boss===8)assert.equal(runs.find(r=>r.arm==='depleted').reward,null)
 }
})

test('B8.2j · actual B7 Auditor references and decision before drawing',()=>{
 let checked=0
 campaign(10001,'nexus','average',{limit:8,control:true,visit({boss,initial}){
  if(boss<4)return
  const m=models[boss]
  const choices={4:['average/filter'],5:['pairs'],6:['attacker/records'],7:['vote','block'],8:['first','last','audit']}
  let s=initial
  while(s.outcome==='active'){
   const hidden={...s,rng:0,heroes:{...s.heroes,pile:s.heroes.pile.toReversed()}}
   for(const policy of choices[boss]){
    const move=chooseTactic(m,s,policy)
    assert.deepEqual(chooseTactic(m,hidden,policy),move)
    if(policy==='first'||policy==='last')assert.deepEqual(move,b7Auditor(s,policy==='last'))
    checked++
   }
   const move=chooseTactic(m,s,choices[boss].at(-1))
   s=m.step(s,move).state
  }
 }})
 assert.ok(checked>100)
})

test('B8.2j · two-way changes, censored pairs and repeated samples',()=>{
 assert.throws(()=>tacticsStudy({one:[],two:[2]}))
 assert.throws(()=>tacticsStudy({one:[1],two:[1]}))
 const g={},win={outcome:'win',hp:4,turns:9},loss={outcome:'loss'}
 paired(g,loss,win)
 paired(g,win,loss)
 paired(g,win,{...win,hp:3,turns:13})
 paired(g,win,{outcome:'incomplete'})
 assert.deepEqual(g,{n:3,gain:1,lost:1,both:1,hp:-1,turns:4,excluded:1})
})

test('B8.2j · accounting of actual attacks, charge windows and matched samples',()=>{
 const report=JSON.parse(readFileSync(new URL('./tactics.json',import.meta.url)))
 assert.equal(report.paths,70)
 for(const [b,rows] of Object.entries(report.combined)){
  assert.equal(rows.primary.entries,70)
  for(const [arm,t] of Object.entries(rows)){
   if(arm==='lineupComparison')continue
   for(const pair of Object.values(t.pairs??{})){
    assert.equal(t.entries,(pair.n??0)+(pair.excluded??0))
    assert.equal(pair.n??0,(pair.both??0)+(pair.gain??0)+(pair.lost??0)+(pair.neither??0))
   }
   for(const [policy,o] of Object.entries(t.outcomes)){
    const count=Object.values(report.samples).reduce((a,s)=>a+(s.bosses[b][arm]?.outcomes[policy].n??0),0)
    assert.equal(count,o.n)
    assert.equal(t.entries,(o.win??0)+(o.loss??0)+(o.draw??0)+(o.incomplete??0))
    const e=o.events??{}
    if(b==='4')assert.equal(e.blocks??0,(e.expired??0)+(e.blocked??0))
    if(b==='5')assert.ok((e.cancelled??0)+(e.healing??0)<=(e.rollback??0))
    if(b==='6'){
     assert.ok((e.blockedTurns??0)<=(e.feeTurns??0))
     assert.ok((e.earlierUse??0)<=(e.earlierUltimate??0))
     assert.ok((e.earlierUltimate??0)<=(e.fasterCharge??0))
    }
    if(b==='7')assert.ok((e.quorum??0)<=(e.votes??0)&&(e.complete??0)<=(e.debate??0))
    if(b==='8')assert.ok((e.met??0)<=(e.evidence??0))
   }
  }
 }
})

test('B8.2j · two paid kitchens, one persistent wound and earlier availability with actual fees',()=>{
 const path=tacticsPath(3,'elixir')
 const {status,runs,paths}=path.injury
 assert.equal(status,'paired')
 assert.deepEqual(paths.map(x=>[x.choice.kind,x.row.outcome]),[['heal','win'],['II','win']])
 const [healthy,hurt]=runs
 assert.deepEqual(healthy.team,hurt.team)
 assert.deepEqual(healthy.deck,hurt.deck)
 assert.deepEqual(healthy.life,[28,30,29])
 assert.deepEqual(hurt.life,[14,30,29])
 const s=path.stops.find(s=>s.boss===6).runs.find(r=>r.arm==='stress').rows[0]
 assert.equal(s.data.earlierUltimate,1)
 assert.equal(s.data.earlierUse,1)
 assert.ok(s.data.paid>0)
})
