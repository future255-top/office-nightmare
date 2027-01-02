import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {thirdRoom,simulateKpi} from './kpi-fixtures.mjs'
import {kpiAttempt,kpiLoadout} from './kpi-opening.mjs'
import {replayKpi,canReveal,reveal} from '../live/kpi-rules.mjs'
import {duel} from '../../docs/simulations/b8-campaign/campaign15.mjs'
import {contracts} from '../live/contracts.mjs'

for(const [i,name] of contracts.entries())test(name+' · Aurora and the four KPI objectives',()=>{
 const room=thirdRoom(i),{teams,hp,temporary}=p.kpiPlan(room),{book}=p.kitchenState(room)
 assert.equal(teams.length,36)
 assert.equal(p.kpiNotice(room).required,'aurora')
 assert.equal(p.previewKpi(room,['ember','aegis','chronos']),null)
 for(const t of [['aurora','aegis','ember'],['aegis','aurora','ember'],['ember','aegis','aurora']]){
  const gear=p.previewKpi(room,t)
  assert.deepEqual(gear.team,t)
  assert.equal(!!gear.temporaryKey,temporary)
  assert.equal(gear.hand,undefined)
 }
 let n=0,wins=0,used=0,held=false
 const attacks=new Set(),goals=new Set()
 for(const team of teams){
  const gear=kpiLoadout(room,team)
  for(const key of (i===1?[47,40001,40002,60001]:[47])){
   const entry=kpiAttempt({...room,run:{...room.run,seed:key}},gear)
   const {battle,seed}=entry
   assert.equal(battle.heroes.maxBoss,[149,166,171][i])
   assert.equal(battle.heroes.hand.length,5)
   assert.equal(battle.kpi.left,2)
   goals.add(battle.kpi.kind)
   const {line,s,history,resolved,redirects,count,objectives}=simulateKpi(entry,name)
   const run=moves=>replayKpi(battle,name,seed,moves)
   for(const kind of objectives)goals.add(kind)
   const label=team.join()+' '+key
   assert.deepEqual(run(line).battle,s,label)
   assert.notEqual(s.outcome,'active')
   history.forEach(x=>attacks.add(x))
   n++;wins+=Number(s.outcome==='win');used+=Number(s.auroraUsed)
   if(!held&&s.auroraUsed){
    const j=line.findIndex(m=>m[0]==='aurora')
    const before=run(line.slice(0,j)),after=run(line.slice(0,j+1))
    assert.ok(canReveal(before.battle))
    assert.equal(before.legal.prices.aurora,0)
    assert.equal(after.battle.heroes.energy,before.battle.heroes.energy)
    assert.deepEqual(after.battle.heroes.hand,before.battle.heroes.hand)
    assert.ok(after.battle.auroraUsed)
    assert.equal(canReveal(after.battle),false)
    assert.throws(()=>reveal(after.battle))
    assert.throws(()=>run([['aurora']]))
    const pass=run([...line.slice(0,j),['end']])
    assert.equal(pass.battle.auroraUsed,false)
    const dead=structuredClone(before.battle)
    dead.heroes.team.find(x=>x.id==='aurora').hp=0
    assert.equal(canReveal(dead),false)
    held=true
   }
   if(i!==1)continue
   const slots=battle.deck.map(({id,tier,branch})=>({id,tier,...(branch?{branch}:{})}))
   const ref=duel({hp,book,d2:true,d3:true,free:[],d4:{powers:true,shield:12}},11,team,slots,seed,'average','none',.75,null,false,'C2',{personal:true,light:true,fast:true,live:true,aid:'none'})
   for(const [a,b] of [[history,ref.history],[resolved,ref.resolved],[redirects,ref.redirect],[s.heroes.team.map(t=>t.hp),ref.life],[s.outcome==='win',ref.win],[count.pairs,ref.pairs],[count.triples,ref.secret],[count.ult,ref.ult],[s.auroraUsed,ref.power==='aurora']])assert.deepEqual(a,b,label)
  }
 }
 console.log(name,{n,wins,used,attacks:[...attacks],goals:[...goals]})
 assert.equal(n,i===1?144:36)
 assert.ok(held)
 assert.equal(attacks.size,6);assert.equal(goals.size,4)
})
