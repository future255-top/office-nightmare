import test from 'node:test'
import assert from 'node:assert/strict'
import {models} from './models.mjs'
import {styles,simulate,decision} from './play.mjs'
import {measure,cases} from './measure.mjs'
import {campaign} from './paths.mjs'
import {completeCampaign} from '../b7-corporate-win.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'

test('B8.1h · balanced cohorts, real recoveries and seven complete control histories',()=>{
 assert.equal(cases.length,700)
 assert.equal(new Set(cases.map(({seed,rescue})=>seed+'/'+rescue)).size,cases.length)
 for(const rescue of FIRST_RESCUES){
  const run=campaign(47,rescue,'average',{control:true})
  const summary=completeCampaign(JSON.parse(JSON.stringify(run.record)))
  assert.deepEqual(run.completed,summary)
  assert.equal(summary.route[0],rescue)
  assert.deepEqual(summary.battles.map(b=>b.boss),[1,2,3,4,5,6,7,8,9,10])
  assert.deepEqual(summary.battles.filter(b=>b.kitchen).map(b=>b.boss),[3,6,9])
  for(const [i,b] of summary.battles.entries()){
   const won=run.rows.filter(r=>r.boss===i+1&&r.outcome==='win')
   assert.equal(won.length,1)
   assert.deepEqual(won[0].team,b.team)
  }
 }
})
test('B8.1h · all 56 matched branches replay their own decisions through the campaign',()=>{
 const {matched,paths,traces}=measure(47,'elixir',{trace:true})
 assert.equal(traces.length,56)
 for(const {boss,record,moves,policy} of traces){
  const m=models[boss],{ticket}=m.read(record)
  const log={...record,events:[{type:'play',from:0,ticket,moves}]}
  const played=m.read(JSON.parse(JSON.stringify(log))).attempts[0]
  const found=matched[boss-3].trials.find(x=>x.style===policy)
  const h=played.final.heroes
  assert.deepEqual(found.life,h.team.map(t=>t.hp))
  assert.equal(found.actions,played.steps.length)
  assert.equal(found.outcome,played.final.outcome==='active'?'incomplete':played.final.outcome)
  if(found.used)assert.ok(found.first<=found.used.turn)
  if(found.second)assert.ok(found.second>=found.used.turn&&found.recharge>=6)
  assert.equal(found.bossHp,h.boss)
  for(const [k,n] of Object.entries(found.cards))assert.ok(n<=found.offered[k]&&found.offered[k]<=found.seen[k])
 }
 for(const p of paths){
  assert.ok(p.rows.slice(0,-1).every(r=>r.outcome==='win'))
  assert.equal(p.complete,p.rows.length===10&&p.rows.at(-1).outcome==='win')
 }
})
test('B8.1h · no hidden draw order used, turn limits and unknown strategies are explicit',()=>{
 let checked=0
 campaign(47,'oracle','average',{control:true,visit({boss,initial}){
  const m=models[boss]
  const hidden=structuredClone(initial)
  hidden.rng=123
  hidden.heroes.pile.reverse()
  for(const style of styles){
   assert.deepEqual(decision(m,initial,style),decision(m,hidden,style))
   checked++
  }
  assert.equal(simulate(boss,initial,'average',{maxSteps:1}).row.outcome,'incomplete')
  assert.throws(()=>simulate(boss,initial,'unknown'))
 }})
 assert.equal(checked,56)
 assert.throws(()=>campaign(47,'oracle','unknown'))
})
