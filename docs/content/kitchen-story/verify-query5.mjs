import test from 'node:test'
import assert from 'node:assert/strict'
import {path as p,main} from './reference4.mjs'
import {queryAdvice} from './query5.mjs'
const {enterQuery}=await main('v2/campaign/query-fixtures.mjs')
const {queryRules}=await main('v2/live/query-rules.mjs')
const {queryLines}=await main('v2/campaign/query-lines.mjs')
test('KS54 · živé avíza a obnova s odloženou kartou',()=>{
 const {db,locked}=enterQuery(1,'Elixir',queryLines[1].team)
 let s=locked,removed=false,interrupted=false
 const seen=new Set()
 for(const move of queryLines[1].line){
  const f=p.currentQuery(s),advice=queryAdvice(f)
  seen.add(advice.tip.id)
  if(advice.status.setAside){
   const replay=p.currentQuery(p.readSave(db))
   assert.equal(replay.battle.removed,f.battle.removed)
   assert.ok(!replay.battle.heroes.hand.includes(f.battle.removed))
   removed=true
  }
  if(advice.tip.id==='rollback'&&advice.status.interrupted)interrupted=true
  s=p.commitQuery(db,s,move)
 }
 assert.ok(removed&&interrupted)
 assert.deepEqual([...seen],['join','delete','rollback'])
})
test('KS54 · izolovaný vstup B11, DISTINCT a tri zásahy Voltu',async()=>{
 const {initial}=await main('docs/simulations/b8-campaign/length.mjs')
 const {initialHealth}=await main('docs/simulations/b5/recovery.mjs')
 const {cards}=await main('docs/simulations/b2-cards.mjs')
 const team=['aegis','chronos','volt'],slots=team.flatMap(id=>cards.filter(c=>c.heroId===id).slice(0,3).map(c=>({id:c.id,tier:'I'})))
 const {sample}=await main('v2/live/opening-tactics.mjs')
 let seed=1
 while(sample(seed,1)>.15)seed++
 const base=initial({hp:initialHealth(['volt']),seed},5,team,slots)
 const order=['Volt-1','Volt-0','a','g','v']
 base.heroes.hand=order;base.heroes.pile=base.deck.map(c=>c.key).filter(k=>!order.includes(k))
 const m=queryRules('Pracovný deň',seed)
 let s=m.announce(base)
 const read=()=>queryAdvice({announcement:m.intent(s),battle:s})
 assert.equal(read().tip.id,'5a')
 for(const [key,n] of [['Volt-1',1],['Volt-0',1],['a',2]]){
  s=m.step(s,[key]).state
  assert.equal(read().status.owners,n)
  if(key==='Volt-1')assert.equal(s.actionLoss.length,1)
 }
})
