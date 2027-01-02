import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {secondRoom,simulateMeeting} from './meeting-fixtures.mjs'
import {meetingAttempt} from './meeting-opening.mjs'
import {meetingRules,replayMeeting} from '../live/meeting-rules.mjs'
import {duel} from '../../docs/simulations/b8-campaign/campaign15.mjs'
import {initialHealth} from '../../docs/simulations/b5/recovery.mjs'
import {contracts} from '../live/contracts.mjs'

test('336 D5 comparisons including delayed effects, follow-up, cooldown and replays',()=>{
 const {room:done}=secondRoom(1),hp=initialHealth(done.rescued.map(x=>x.toLowerCase()))
 let wins=0,runs=0,variants=0,debates=0,redirected=0
 for(const team of p.kitchenTeams(done))for(const seed0 of [47,40001,40002,60001]){
  const gear=p.previewKitchen(done,team),base={...done,run:{...done.run,seed:seed0}}
  const {battle,seed}=meetingAttempt(base,gear)
  const slots=battle.deck.map(({id,tier})=>({id,tier}))
  const ref=duel({hp,book:p.kitchenState(done).book,d2:true,d3:true,free:[]},7,team,slots,seed,'average','none',.75,null,false,'C2',{personal:true,light:true,fast:true,live:true,aid:'none'})
  const run=simulateMeeting({battle,seed,difficulty:done.difficulty})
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
  const replay=replayMeeting(battle,done.difficulty,seed,JSON.parse(JSON.stringify(run.line)))
  assert.equal(replay.turns,ref.turns,msg)
  assert.deepEqual(replay.battle,s,msg)
  runs++
  variants+=Number(ref.history.includes('7a'))
  debates+=Number(ref.history.includes('7b'))
  redirected+=ref.redirect
  wins+=Number(ref.win)
 }
 console.log({wins,runs,variants,debates,redirected})
 assert.equal(runs,336)
 assert.ok(variants>0&&debates>0&&redirected>0)
})
test('same campaign route, all eligible teams, all three contracts',()=>{
 for(let i=0;i<3;i++){
  const {room:done}=secondRoom(i)
  let wins=0,count=0,turns=0
  for(const team of p.kitchenTeams(done)){
   const gear=p.previewKitchen(done,team),a=meetingAttempt(done,gear)
   const run=simulateMeeting({...a,difficulty:done.difficulty})
   assert.ok(['win','loss','draw'].includes(run.s.outcome))
   count++
   turns+=run.count.turns
   wins+=Number(run.s.outcome==='win')
  }
  assert.equal(count,84)
  console.log(contracts[i],{wins,count,turns})
 }
})

test('live vote, ordinary speakers, ordered replies and blocked discussion use the announced force',()=>{
 const {room}=secondRoom(1),gear=p.previewKitchen(room,['aegis','chronos','ember'])
 const {battle,seed}=meetingAttempt(room,gear)
 const m=meetingRules(room.difficulty,seed)
 function position(turn,variant,seq=[],boss=76){
  const s=structuredClone(battle)
  delete s.redirect
  s.heroes.turn=s.opening.turn=turn
  s.heroes.boss=s.opening.before=s.opening.boss=boss
  s.opening.swapped=false
  s.tactics={variant,chair:0}
  s.sequence=seq
  return s
 }
 const unanswered=m.intent(battle)
 assert.equal(unanswered.needed,2)
 const two=structuredClone(battle)
 two.opening.spoke=[0,1]
 assert.equal(m.intent(two).needed,0)
 assert.equal(m.intent(two).force,15)
 assert.equal(m.intent(two).swapped,false)
 assert.equal(m.intent(position(2,'7a',['d','r'])).force,7)
 assert.equal(m.intent(position(2,'7a',['r','d'])).force,26)
 const pair=position(3,'7b',['r','d'])
 assert.deepEqual(m.intent(pair).forces,[4,4,14])
 assert.deepEqual(m.intent(position(3,'7b',['d','r'])).forces,[17,17,17])
 for(const s of [battle,two,pair,position(2,'7a',['d','r']),position(2,'')]){
  assert.deepEqual(m.step(s,['end']).result.strike,m.intent(s))
 }
 const debate=position(6,'')
 debate.opening.discussionBonus=3
 const {target:[slot],force}=m.intent(debate)
 assert.equal(force,33)
 debate.heroes.team[slot].shield=force-1
 assert.equal(m.intent(debate).missingShield,1)
 assert.equal(m.step(debate,['end']).state.opening.discussionBonus,6)
 debate.heroes.team[slot].shield=force
 assert.equal(m.step(debate,['end']).state.opening.discussionBonus,0)
})
