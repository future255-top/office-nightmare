import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {fifthWin,simulateSas} from './sas-fixtures.mjs'
import {sasAttempt,sasHealth} from './sas-opening.mjs'
import {sasRules,replaySas} from '../live/sas-rules.mjs'
import {duel} from '../../docs/simulations/b8-campaign/campaign15.mjs'
import {initial} from '../../docs/simulations/b8-campaign/length.mjs'
import {initialHealth} from '../../docs/simulations/b5/recovery.mjs'
import {contracts,encounterScale} from '../live/contracts.mjs'
import {sample} from '../live/opening-tactics.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {starters} from './inbox-fixtures.mjs'

test('140 D5 comparisons including delayed effects, follow-up, cooldown and replays',()=>{
 const {done}=fifthWin(1),hp=sasHealth(done,p.queryVictory(done))
 let wins=0,runs=0,variants=0,redirected=0
 for(const team of p.sasTeams(done))for(const seed0 of [47,40001,40002,60001]){
  const gear=p.previewSas(done,team),base={...done,run:{...done.run,seed:seed0}}
  const {battle,seed}=sasAttempt(base,gear)
  const slots=battle.deck.map(({id,tier})=>({id,tier}))
  const ref=duel({hp},6,team,slots,seed,'average','none',.75,null,false,'C2',{personal:true,light:true,fast:true,live:true,aid:'none'})
  const run=simulateSas({battle,seed,difficulty:done.difficulty})
  const {s,count}=run
  const msg=team.join()+' '+seed0
  assert.equal(ref.limit,false,msg)
  assert.notEqual(s.outcome,'active',msg)
  assert.deepEqual(run.history,ref.history,msg)
  assert.deepEqual(run.resolved,ref.resolved,msg)
  assert.equal(run.redirects,ref.redirect,msg)
  assert.deepEqual(s.heroes.team.map(t=>t.hp),ref.life,msg)
  assert.equal(count.turns,ref.turns,msg)
  assert.equal(s.outcome==='win',ref.win,msg)
  assert.equal(count.pairs,ref.pairs,msg)
  assert.equal(count.triples,ref.secret,msg)
  assert.equal(count.ult,ref.ult,msg)
  const replay=replaySas(battle,done.difficulty,seed,JSON.parse(JSON.stringify(run.line)))
  assert.equal(replay.turns,ref.turns,msg)
  assert.deepEqual(replay.battle,s,msg)
  runs++
  variants+=Number(ref.history.includes('6a'))
  redirected+=ref.redirect
  wins+=Number(ref.win)
 }
 console.log({wins,runs,variants,redirected})
 assert.equal(runs,140)
 assert.ok(variants>0&&redirected>0)
})
test('same campaign route, all eligible teams, all three contracts',()=>{
 for(let i=0;i<3;i++){
  const {done}=fifthWin(i)
  let wins=0,count=0,turns=0
  for(const team of p.sasTeams(done)){
   const gear=p.previewSas(done,team),a=sasAttempt(done,gear)
   const run=simulateSas({...a,difficulty:done.difficulty})
   assert.ok(['win','loss','draw'].includes(run.s.outcome))
   count++
   turns+=run.count.turns
   wins+=Number(run.s.outcome==='win')
  }
  assert.equal(count,[56,35,35][i])
  console.log(contracts[i],{wins,count,turns})
 }
})

function position(i,{team=starters,hand=['a'],turn=5,boss=80,variant=true,charge=6}={}){
 const difficulty=contracts[i],maximum=encounterScale(difficulty).health(160)
 let seed=1
 while(variant?sample(seed,turn)>.5:sample(seed,turn)<.96)seed++
 const slots=team.flatMap(hero=>cards.filter(c=>c.heroId===hero)
  .sort((a,b)=>Number(hand.includes(b.key))-Number(hand.includes(a.key)))
  .slice(0,3).map(c=>({id:c.id,tier:'I'})))
 const hp=initialHealth(team.filter(id=>!starters.includes(id)))
 const base=initial({hp,seed},6,team,slots),h=base.heroes,o=base.opening
 const order=[...hand,...base.deck.map(c=>c.key).filter(k=>!hand.includes(k))]
 h.hand=order.slice(0,5)
 h.pile=order.slice(5)
 h.maxBoss=maximum
 o.before=o.boss=h.boss=boss
 o.turn=h.turn=turn
 h.charge=charge
 if(turn===5)Object.assign(o,{minions:[6,6],fatal:0})
 if(turn===3)Object.assign(o,{overflow:1,macro:1})
 const m=sasRules(difficulty,seed)
 return {s:m.announce(base),m,seed,difficulty}
}
for(const [i,name] of contracts.entries()){
 const scale=encounterScale(name).strike
 test(name+' · 6a freezes the carrier and pays only for destroyed records',()=>{
  const {s,m,seed,difficulty}=position(i)
  const frozen=structuredClone(s)
  assert.equal(m.intent(s).name,'6a')
  assert.equal(m.intent(s).force,scale(24))
  const hit=m.step(s,['a','batch1'])
  assert.deepEqual(s,frozen)
  assert.equal(hit.state.heroes.boss,80)
  assert.equal(hit.state.opening.minions[0],0)
  assert.equal(m.intent(hit.state).force,scale(20))
  assert.equal(m.intent(hit.state).rebound,4)
  assert.equal(m.intent(hit.state).primary,0)
  assert.throws(()=>replaySas(s,difficulty,seed,[['a','batch1'],['!1','batch1']]))
  const out=replaySas(s,difficulty,seed,[['a','batch1'],['end']])
  assert.equal(out.battle.heroes.boss,76)
  assert.equal(out.battle.opening.before,76)
  assert.deepEqual(out.last.announcement,out.last.result.strike)
  assert.deepEqual(out.battle.opening.minions,[0,0])
  for(const boss of [80,81]){
   const {s,m}=position(i,{boss,variant:false})
   assert.equal(m.intent(s).phase,boss===80?2:1)
   assert.equal(m.intent(s).force,scale(boss===80?31:28))
  }
 })
 test(name+' · macro, surcharge, shield boundary and accurate warning',()=>{
  const {s,m,seed,difficulty}=position(i,{turn:3})
  const ordinary=position(i,{turn:1})
  assert.equal(m.cost(s,'a'),ordinary.m.cost(ordinary.s,'a')+1)
  assert.equal(m.cost(s,'!1'),ordinary.m.cost(ordinary.s,'!1'))
  s.heroes.energy=m.cost(s,'a')-1
  const legal=replaySas(s,difficulty,seed,[]).legal
  assert.ok(!legal.moves.some(row=>row[0]==='a'))
  assert.equal(legal.prices.a,m.cost(s,'a'))
  for(const full of [true,false]){
   const {s,m}=position(i,{turn:2})
   s.opening.macro=0
   s.heroes.team[0].shield=scale(8)-Number(!full)
   const response=m.step(s,['end'])
   assert.equal(response.state.opening.overflow,full?null:0)
   assert.equal(response.state.opening.macro,0)
   assert.equal(response.result.strike.forces[0],scale(11))
  }
  const b=position(i,{turn:4})
  const out=b.m.advance(b.s,b.m.step(b.s,['end']))
  const {name:move,primary:target,force}=b.m.intent(out.state)
  assert.deepEqual(out.result.warning,{name:move,target,force})
 })
 test(name+' · all 40 cards and 10 ultimates, including independent target selection',()=>{
  const seen=new Set(),ult=new Set()
  for(const c of cards){
   const team=[...new Set([c.heroId,...starters])].slice(0,3)
   const {m,s}=position(i,{team,hand:[c.key]})
   if(c.key==='Hex-3')s.heroes.curseUntil=5
   for(const k of [c.key,'!0']){
    const moves=m.moves(s).filter(a=>a[0]===k)
    assert.ok(moves.length,k)
    for(const move of moves){
     const x=m.step(s,move)
     assert.equal(x.price,m.cost(s,k))
     if(x.state.outcome==='active'){
      const end=m.step(x.state,['end'])
      assert.deepEqual(end.result.strike,m.intent(x.state))
     }
    }
   }
   seen.add(c.key)
   ult.add(c.heroId)
  }
  assert.equal(seen.size,40)
  assert.equal(ult.size,10)
 })
}
