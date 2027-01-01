import test from 'node:test'
import assert from 'node:assert/strict'
import {contracts} from '../live/contracts.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
import {replayDashboard} from '../live/dashboard-combat.mjs'
import {position,arrive,simulateDashboard} from './dashboard-fixtures.mjs'
import {duel} from '../../docs/simulations/b8-campaign/campaign15.mjs'
import {initialHealth} from '../../docs/simulations/b5/recovery.mjs'
import {encounterDeal} from './encounter-deal.mjs'
import {dashboardFirst} from './dashboard-opening.mjs'
import {readRoom,previewKitchen,kitchenTeams} from './first-kitchen.mjs'

const json=x=>JSON.parse(JSON.stringify(x))
for(const [i,name] of contracts.entries())test(name+' · victory through both phases, restore every move and reject invalid targets',()=>{
 const start=arrive(i),{battle,seed}=start,original=structuredClone(battle)
 const {line,s}=simulateDashboard(start)
 const run=moves=>replayDashboard(battle,name,seed,json(moves))
 let current=run([]),phase2=false
 for(const [index,move] of line.entries()){
  assert.ok(current.legal.moves.some(m=>JSON.stringify(m)===JSON.stringify(move)))
  const plan=current.announcement
  phase2||=plan.phase===2
  current=run(line.slice(0,index+1))
  assert.deepEqual(current.last.announcement,plan)
  if(current.last.result?.strike)assert.deepEqual(current.last.result.strike,plan)
 }
 assert.equal(phase2,true)
 assert.equal(current.battle.outcome,'win')
 assert.deepEqual(current.battle,s)
 assert.deepEqual(current.legal.moves,[])
 assert.deepEqual(current.found,[10])
 assert.throws(()=>run([...line,['end']]))
 assert.throws(()=>run([['a']]))
 assert.throws(()=>run([['v','filter']]))
 assert.throws(()=>run([['a','unknown']]))
 assert.throws(()=>run([['a','filter'],['d','filter']]))
 assert.throws(()=>run([['discard',[]]]))
 const skip=[]
 do{skip.push(['end'])}while(run(skip).battle.outcome==='active')
 assert.equal(run(skip).battle.outcome,'loss')
 assert.deepEqual(battle,original)
})

test('D5 comparison · 20 trios, four deals, two targeting policies, including late cycles',()=>{
 const {room}=arrive(1)
 const hp=initialHealth(readRoom(room).roster.slice(3))
 let runs=0,beam=0,redirected=0
 const wins=[0,0]
 for(const team of kitchenTeams(room))for(const campaign of [47,40001,40002,60001]){
  const loadout=previewKitchen(room,team)
  const {state,seed}=encounterDeal({...room,run:{...room.run,seed:campaign}},loadout,{stage:4,maximum:150,ward:4})
  state.opening.crystals={filter:8,dax:8}
  const {battle}=dashboardFirst(state,room.difficulty,seed)
  const slots=battle.deck.map(({id,tier})=>({id,tier}))
  assert.equal(seed,fightSeed(campaign,4))
  for(const focus of [false,true]){
   const ref=duel({hp},4,team,slots,seed,'average','none',.75,null,focus,'C2',
    {personal:true,light:true,fast:true,live:true,aid:'none'})
   const run=simulateDashboard({battle,difficulty:room.difficulty,seed},focus)
   const {s,count}=run
   assert.equal(ref.limit,false)
   assert.notEqual(s.outcome,'active')
   assert.deepEqual(run.history,ref.history)
   assert.deepEqual(run.resolved,ref.resolved)
   assert.equal(run.redirects,ref.redirect)
   assert.deepEqual(s.heroes.team.map(t=>t.hp),ref.life)
   assert.equal(count.turns,ref.turns)
   assert.equal(s.outcome==='win',ref.win)
   assert.equal(count.pairs,ref.pairs)
   assert.equal(count.triples,ref.secret)
   assert.equal(count.ult,ref.ult)
   const replay=replayDashboard(battle,room.difficulty,seed,json(run.line))
   assert.equal(replay.turns,ref.turns)
   assert.deepEqual(replay.battle,s)
   if(s.heroes.turn>ref.turns){
    assert.equal(s.outcome,'win')
    assert.equal(replay.last.result.outcome,'active')
    assert.equal(replay.announcement,null)
   }
   runs++
   beam+=Number(ref.history.includes('4a'))
   redirected+=ref.redirect
   wins[Number(focus)]+=Number(ref.win)
  }
 }
 assert.equal(runs,160)
 assert.ok(beam>0&&redirected>0)
 console.log({runs,beam,redirected,unrestricted:wins[0],crystalsFirst:wins[1]})
})

test('debt and penalty apply once, both crystals broken release the penalty',()=>{
 const {s,seed,difficulty}=position({turn:3,hand:['r','a','u']})
 const run=moves=>replayDashboard(s,difficulty,seed,moves)
 const penalty=run([['r'],['end']])
 assert.equal(penalty.battle.heroes.energy,3)
 const broken=run([['r'],['a','dax'],['u','filter'],['end']])
 assert.equal(broken.battle.heroes.energy,4)
 assert.equal(broken.battle.heroes.ward,0)
 assert.equal(broken.last.result.interrupted,true)
 const after=run([['r'],['a','dax'],['u','filter'],['end'],['end']])
 assert.equal(after.battle.heroes.energy,5)
})
test('completed V3 pair and secret apply once after blocking, spare energy is not carried',()=>{
 const {s,seed,difficulty}=position({turn:2,hand:['g','p','a']})
 const line=[['g'],['p','dax'],['a','dax']]
 const run=moves=>replayDashboard(s,difficulty,seed,moves)
 assert.deepEqual(run(line.slice(0,1)).found,[])
 assert.equal(run(line.slice(0,2)).last.refund,1)
 const before=run(line)
 assert.deepEqual(before.found,[10,46])
 assert.equal(before.last.refund,0)
 assert.equal(before.battle.heroes.energy,2)
 const bare=run([...line,['end']])
 assert.equal(bare.last.result.fullBlocks,0)
 assert.equal(bare.battle.heroes.boss,before.battle.heroes.boss)
 const next=run([...line,['v',0],['end']])
 assert.equal(next.last.result.fullBlocks,1)
 assert.equal(next.last.result.echo,4)
 assert.equal(next.battle.heroes.energy,5)
 assert.equal(next.battle.heroes.boss,before.battle.heroes.boss-8)
})
