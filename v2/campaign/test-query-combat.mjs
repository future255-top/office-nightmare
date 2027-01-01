import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {fourthWin,simulateQuery} from './query-fixtures.mjs'
import {queryAttempt,queryHealth} from './query-opening.mjs'
import {queryRules,replayQuery} from '../live/query-rules.mjs'
import {duel} from '../../docs/simulations/b8-campaign/campaign15.mjs'
import {initial} from '../../docs/simulations/b8-campaign/length.mjs'
import {initialHealth} from '../../docs/simulations/b5/recovery.mjs'
import {contracts,encounterScale} from '../live/contracts.mjs'
import {sample} from '../live/opening-tactics.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {starters} from './inbox-fixtures.mjs'

function position(i,{team=starters,hand=[],turn=1,boss,distinct=false,charge=0}={}){
 const difficulty=contracts[i],maximum=encounterScale(difficulty).health(156)
 let seed=1
 while(distinct?sample(seed,turn)>.15:sample(seed,turn)<.4)seed++
 const slots=team.flatMap(hero=>cards.filter(c=>c.heroId===hero)
  .sort((a,b)=>Number(hand.includes(b.key))-Number(hand.includes(a.key)))
  .slice(0,3).map(c=>({id:c.id,tier:'I'})))
 const hp=initialHealth(team.filter(id=>!starters.includes(id)))
 const base=initial({hp,seed},5,team,slots),h=base.heroes,o=base.opening
 const order=[...hand,...base.deck.map(c=>c.key).filter(k=>!hand.includes(k))]
 h.hand=order.slice(0,5)
 h.pile=order.slice(5)
 h.maxBoss=maximum
 o.before=o.boss=h.boss=boss??maximum
 o.turn=h.turn=turn
 h.charge=charge
 const m=queryRules(difficulty,seed)
 return {s:m.announce(base),m,seed,difficulty}
}
function end(m,s){
 const prior=structuredClone(s),plan=m.intent(s)
 const out=m.step(s,['end'])
 assert.deepEqual(s,prior)
 if(out.result.strike)assert.deepEqual(out.result.strike,plan)
 return m.advance(s,out)
}
for(const [i,difficulty] of contracts.entries()){
 const scale=encounterScale(difficulty).strike
 test(difficulty+' · DISTINCT counts different card owners, excludes ultimates and locks targets',()=>{
  const {s,m}=position(i,{hand:['g','v','a','h'],distinct:true,charge:6})
  const plan=m.intent(s)
  assert.equal(plan.name,'5a')
  let state=s
  for(const [move,price] of [[['!1'],9],[['g'],7],[['v',0],7],[['a'],5],[['h'],3]]){
   state.heroes.energy=5
   state=m.step(state,move).state
   assert.equal(m.intent(state).force,scale(price))
   assert.deepEqual(m.intent(state).target,plan.target)
   end(m,state)
  }
  assert.deepEqual(s.tactics.actors,[])
 })
 test(difficulty+' · DELETE at 7 and 8 shield, set aside exactly one physical card, return to deck',()=>{
  for(const block of [7,8]){
   const {s,m}=position(i,{turn:2})
   const target=m.intent(s).target[0]
   s.heroes.team[target].shield=block
   const response=end(m,s),after=response.state
   assert.equal(response.result.interrupted,block===8)
   assert.equal(after.heroes.hand.length,block===8?5:4)
   assert.equal(after.removed===null,block===8)
   const all=n=>[...n.heroes.hand,...n.heroes.pile,...n.discard]
   if(block===7)assert.ok(!all(after).includes(after.removed))
   const next=end(m,after).state
   assert.equal(next.removed,null)
   assert.equal(new Set(all(next)).size,9)
   assert.equal(all(next).length,9)
  }
 })
 test(difficulty+' · consecutive action losses only, healing cap, threshold and lethal burn',()=>{
  for(const [hp,cap] of [[79,10],[78,14]]){
   const {s,m}=position(i,{turn:3,boss:hp})
   for(const [losses,stop] of [[[16],false],[[7,0,9],false],[[7,9],true]]){
    const state=structuredClone(s)
    state.actionLoss=losses
    state.opening.boss=state.heroes.boss=hp-16
    assert.equal(m.intent(state).phase,hp===78?2:1)
    assert.equal(m.intent(state).interrupted,stop)
    const {result}=end(m,state)
    assert.equal(result.healed,stop?0:cap)
    assert.equal(result.after.boss,hp-16+(stop?0:cap))
   }
  }
  const {s,m}=position(i,{turn:3,boss:3})
  s.heroes.fire=[3]
  const {result}=end(m,s)
  assert.equal(result.outcome,'win')
  assert.equal(result.healed,0)
  assert.equal(result.strike,null)
 })
 test(difficulty+' · 40 individual cards, ten ultimates and announced response',()=>{
  const seen=new Set(),ulti=new Set()
  for(const c of cards){
   const team=[...new Set([c.heroId,...starters])].slice(0,3)
   const {m,s}=position(i,{team,hand:[c.key],charge:6,turn:3})
   s.heroes.curseUntil=3
   const legal=m.moves(s)
   for(const k of [c.key,'!0']){
    const moves=legal.filter(x=>x[0]===k)
    assert.ok(moves.length,k)
    for(const move of moves){
     const x=m.step(s,move)
     assert.equal(x.state.heroes.usedBy,k==='!0'?c.heroId:null)
     assert.deepEqual(x.state.actionLoss,[s.heroes.boss-x.state.heroes.boss])
     assert.equal(m.intent(x.state).interrupted,false)
     end(m,x.state)
    }
   }
   seen.add(c.key)
   ulti.add(c.heroId)
  }
  assert.equal(seen.size,40)
  assert.equal(ulti.size,10)
 })
}
test('140 D5 comparisons including delayed effects, follow-up, cooldown and replays',()=>{
 const {done}=fourthWin(1),hp=queryHealth(done,p.dashboardVictory(done))
 let wins=0,runs=0,variants=0,redirected=0
 for(const team of p.queryTeams(done))for(const seed0 of [47,40001,40002,60001]){
  const gear=p.previewQuery(done,team),base={...done,run:{...done.run,seed:seed0}}
  const {battle,seed}=queryAttempt(base,gear)
  const slots=battle.deck.map(({id,tier})=>({id,tier}))
  const ref=duel({hp},5,team,slots,seed,'average','none',.75,null,false,'C2',{personal:true,light:true,fast:true,live:true,aid:'none'})
  const run=simulateQuery({battle,seed,difficulty:done.difficulty})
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
  const replay=replayQuery(battle,done.difficulty,seed,JSON.parse(JSON.stringify(run.line)))
  assert.equal(replay.turns,ref.turns,msg)
  assert.deepEqual(replay.battle,s,msg)
  runs++
  variants+=Number(ref.history.includes('5a'))
  redirected+=ref.redirect
  wins+=Number(ref.win)
 }
 console.log({wins,runs,variants,redirected})
 assert.equal(runs,140)
 assert.ok(variants>0&&redirected>0)
})
test('same campaign route, all eligible teams, all three contracts',()=>{
 for(let i=0;i<3;i++){
  const {done}=fourthWin(i)
  let wins=0,count=0,turns=0
  for(const team of p.queryTeams(done)){
   const gear=p.previewQuery(done,team),a=queryAttempt(done,gear)
   const run=simulateQuery({...a,difficulty:done.difficulty})
   assert.ok(['win','loss','draw'].includes(run.s.outcome))
   count++
   turns+=run.count.turns
   wins+=Number(run.s.outcome==='win')
  }
  assert.equal(count,35)
  console.log(contracts[i],{wins,count,turns})
 }
})
