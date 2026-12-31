import test from 'node:test'
import assert from 'node:assert/strict'
import {keeperLog} from './b7-inbox-entry-check.mjs'
import {rules as entryRules} from './b7-inbox-entry.mjs'
import {loseInbox} from './b7-inbox-retry-check.mjs'
import {rules as attemptRules,replayInboxAttempts} from './b7-inbox-retry.mjs'
import {fightRules,inboxIntent,replayInbox,rules as cycleRules,stepInbox,stepInboxFight} from './b7-inbox.mjs'

// One legal starting point. Only decisions vary, never HP, the deck or RNG.
const entry={rules:entryRules,keeper:keeperLog(47,'Elixir',0,'+g'),
 team:['aegis','chronos','ember'],reward:{kind:'II',key:'a'}}
const record=moves=>({rules:fightRules,entry,moves})
const replay=moves=>replayInbox(record(moves))
const step=(s,...move)=>stepInboxFight(s,move).state
const hp=s=>s.heroes.team.map(h=>h.hp)
const reload=data=>JSON.parse(JSON.stringify(data))
const versions=['B7.2b/inbox-cycle/model/1','B7.2c1/inbox-cycle/model/1',cycleRules]

const toFourth=[
 ['h'],['r'],['p'],['v',0],['w'],['end'],
 ['discard',['g']],['a'],['!1'],['end'],
 ['discard',['v']],['h'],['g'],['end']
]

const win=[
 ['v',0],['p'],['w'],['r'],['h'],['end'],
 ['discard',['a']],['!0'],['d'],['end'],
 ['a'],['p'],['w'],['v',1],['end'],
 ['a'],['g'],['d'],['end'],
 ['discard',['r']],['a'],['v',1],['w'],['p'],['end'],
 ['discard',['p']],['u'],['d'],['end'],
 ['a'],['g'],['r'],['d'],['v',0],['end'],
 ['discard',['a','u']],['g'],['v',1],['end'],
 ['discard',['g']],['r'],['d'],['u'],['v',0],['end'],
 ['u'],['a']
]

// All three outcomes are reachable from the same start of turn 13.
const toFinalTurn=[
 ['r'],['v',0],['h'],['w'],['p'],['end'],
 ['discard',['a']],['g'],['p'],['end'],
 ['discard',['a']],['w'],['h'],['r'],['v',1],['end'],
 ['g'],['a'],['end'],
 ['discard',['h']],['r'],['g'],['v',0],['w'],['end'],
 ['discard',['w']],['u'],['d'],['end'],
 ['a'],['v',1],['h'],['end'],
 ['discard',['u']],['w'],['g'],['p'],['end'],
 ['discard',['v']],['r'],['g'],['h'],['a'],['end'],
 ['u'],['p'],['end'],
 ['discard',['h','v']],['g'],['w'],['d'],['end'],
 ['discard',['w']],['h'],['v',2],['p'],['end']
]

test('B7.2d · all three cycle formats preserve the old stopping point, only the new one can continue',()=>{
 const full=replay(toFourth)
 const first=full.final
 assert.deepEqual([first.heroes.turn,first.heroes.boss,hp(first),first.heroes.hand],
  [4,102,[5,10,10],['d','a','u','w','v']])
 for(const rules of versions){
  assert.deepEqual(replayInbox({rules,entry,moves:toFourth}),full)
  for(const action of [['end'],['d'],['discard',[]]]){
   assert.throws(()=>replayInbox({rules,entry,moves:[...toFourth,action]}),
    e=>/ťah 4 · akcia 15/.test(e.message)&&/cyklus/.test(e.cause?.message))
  }
 }
 assert.throws(()=>stepInbox(first,['end']),/cyklus/)
 assert.equal(step(first,'end').heroes.turn,5)
 assert.equal(step(first,'d').heroes.boss,98)
 assert.deepEqual(step(first,'discard',[]).removed,[])
})

test('B7.2d · Chronos spending the last energy changes the next phase, never the current flood',()=>{
 const first=replay(toFourth).final
 const before=reload(first)
 for(const [keys,boss,phase,power] of [[['d','u','a'],72,2,11],[['u','a','d'],73,1,10]]){
  const paid=keys.reduce((s,k)=>step(s,k),first)
  const announcement=inboxIntent(paid)
  assert.deepEqual([paid.heroes.energy,paid.heroes.boss,paid.heroes.fire],[0,boss,[]])
  assert.deepEqual([announcement.target,announcement.phase,announcement.force,announcement.outgoingSpam],
   [[1],1,15,1])
  const {state:reply,result}=stepInboxFight(paid,['end'])
  assert.deepEqual(result.strike,announcement)
  assert.deepEqual([hp(reply),reply.heroes.hand,reply.opening.spam,reply.heroes.round.handLimit],
   [[5,0,10],['p','h','g','d','v'],1,6])
  const plan=inboxIntent(reply)
  assert.deepEqual([plan.phase,plan.force,plan.target,plan.hand.maxDiscard],[phase,power,[0,2],1])
  assert.throws(()=>step(reply,'discard',['p','h']))
  const cleared=step(reply,'discard',['p'])
  assert.deepEqual([cleared.heroes.round.handLimit,inboxIntent(cleared).force],[7,power-3])
 }
 assert.deepEqual(first,before)
})

test('B7.2d · two waves restrict the eighth hand, discard order cannot bias the next shuffle',()=>{
 const state=replay(win.slice(0,35)).final
 const before=reload(state)
 assert.deepEqual([state.heroes.turn,state.heroes.hand,hp(state),state.opening.spam],
  [8,['u','d','v','a','g'],[5,8,0],2])
 for(const [ids,force,cap] of [[[],14,5],[['a'],11,6],[['a','u'],8,7]]){
  const kept=step(state,'discard',ids)
  const {target,hand,force:power}=inboxIntent(kept)
  assert.deepEqual([target,power,hand.cardLimit,kept.heroes.round.handLimit],[[0,1],force,cap,cap])
  assert.deepEqual([kept.heroes.energy,kept.heroes.charge,kept.rng],[3,0,state.rng])
  assert.throws(()=>step(kept,'discard',[]))
  for(const key of ids)assert.throws(()=>step(kept,key),/ruke/)
 }
 for(const ids of [['a','u','g'],['a','a'],['r'],['h'],[null]])assert.throws(()=>step(state,'discard',ids))
 const clear=step(state,'discard',['a','u'])
 assert.deepEqual(clear,step(state,'discard',['u','a']))
 assert.deepEqual(clear.discard,['u','a'])
 const next=step(step(step(clear,'g'),'v',1),'end')
 assert.deepEqual([next.heroes.hand,next.heroes.pile,next.rng,next.heroes.energy,next.opening.spam],
  [['r','d','v','u','g'],['a'],1580021501,4,0])
 assert.deepEqual(hp(next),[3,8,0])
 const reduced=step(next,'discard',['g'])
 const call=inboxIntent(reduced)
 assert.deepEqual([call.target,call.hand.mark,call.force],[[0],0,17])
 assert.throws(()=>step(next,'discard',['r']))
 assert.deepEqual(state,before)
})

test('B7.2d · dead owners leave every card zone, the final survivor can win on the tenth turn',()=>{
 const {steps,final}=replay(win)
 const seventh=steps[28].state
 assert.deepEqual([hp(seventh),seventh.heroes.hand,seventh.heroes.pile],[[8,8,0],['r','v','a','g','d'],['u']])
 assert.throws(()=>step(seventh,'v',2),/cieľ/)
 const tenth=steps[44].state
 assert.deepEqual([tenth.heroes.turn,tenth.heroes.energy,tenth.heroes.boss,hp(tenth),tenth.heroes.hand],
  [10,3,18,[0,8,0],['a','u','r']])
 assert.deepEqual([tenth.heroes.pile,tenth.discard,tenth.heroes.charge,tenth.heroes.usedBy],[[],[],0,'aegis'])
 assert.throws(()=>step(tenth,'!1'),/Ulti/)
 assert.equal(steps[45].state.heroes.boss,8)
 assert.equal(steps[46].result,null)
 assert.deepEqual([final.outcome,final.heroes.boss,hp(final),final.rng],['win',0,[0,8,0],tenth.rng])
 assert.equal(inboxIntent(final),null)
 const alternative=step(step(tenth,'a'),'end')
 assert.deepEqual([alternative.outcome,alternative.heroes.boss,hp(alternative)],['loss',8,[0,0,0]])
})

test('B7.2d · turn 13, lethal strike, fire, simultaneous knockout and defeat from the same decisions',()=>{
 const {final:ready}=replay(toFinalTurn)
 const h=ready.heroes
 assert.deepEqual([h.turn,h.boss,h.fire,h.charge,h.hand,hp(ready)],[13,6,[4],6,['g','v','d'],[1,0,0]])
 const before=reload(ready)
 const cases=[
  [[['end']],'loss',2,0],
  [[['!0'],['end']],'draw',0,0],
  [[['d'],['end']],'win',0,1],
  [[['v',0],['d']],'win',0,1]
 ]
 for(const [suffix,outcome,boss,life] of cases){
  const moves=[...toFinalTurn,...suffix]
  const {final,steps}=replay(moves)
  const last=steps.at(-1).result
  assert.deepEqual([final.outcome,final.heroes.boss,hp(final),final.heroes.turn],[outcome,boss,[life,0,0],13])
  assert.deepEqual([final.rng,final.opening,inboxIntent(final)],[ready.rng,null,null])
  if(last){
   assert.deepEqual([last.outcome,last.after.spam,final.heroes.hand],[outcome,0,[]])
   if(outcome==='win')assert.deepEqual([last.tick,last.strike,last.loss],[2,null,[0,0,0]])
   else{
    // Ember is down. The surviving dose deals four, with no passive bonus.
    assert.deepEqual([last.tick,last.strike.force,last.loss],[4,17,[1,0,0]])
    assert.deepEqual([last.blocked[0],last.reflected],outcome==='draw'?[8,4]:[0,0])
   }
  }else assert.deepEqual([outcome,final.heroes.fire],['win',[4]])
  for(const extra of [['end'],['discard',[]],['g'],['!0']])
   assert.throws(()=>step(final,...extra),/skončil/)
  assert.throws(()=>replay([...moves,['end']]),e=>/ťah 13/.test(e.message)&&/skončil/.test(e.cause?.message))
 }
 assert.deepEqual(ready,before)
})

test('B7.2d · every prefix restores the exact state and the same remaining decisions',()=>{
 let checked=0
 for(const moves of [win,[...toFinalTurn,['!0'],['end']]]){
  const log=record(moves),before=reload(log)
  const {initial,steps,final}=replayInbox(log)
  for(let n=0;n<=moves.length;n++){
   const recovered=replayInbox(reload(record(moves.slice(0,n)))).final
   assert.deepEqual(recovered,n?steps[n-1].state:initial)
   const end=moves.slice(n).reduce((s,m)=>stepInboxFight(s,m).state,recovered)
   assert.deepEqual(end,final)
   checked++
  }
  assert.deepEqual(log,before)
 }
 assert.equal(checked,108)
})

test('B7.2d · reject injected state, expired choices, duplicate discards and a second ultimate',()=>{
 const partial=record(win.slice(0,35)),before=reload(partial)
 for(const extra of [{outcome:'win'},{stage:2},{spam:0},{rng:1},{heroes:{}},{ticket:1}]){
  assert.throws(()=>replayInbox({...partial,...extra}))
  assert.throws(()=>replayInbox({...partial,entry:{...entry,...extra}}))
 }
 for(const tail of [
  [['discard',['a','u']],['discard',[]]], [['g'],['discard',[]]],
  [['discard',['u','a']],['u']], [['discard',['g','g']]],
  [['!1']], [['v',2]], [['end'],['end']]
 ])assert.throws(()=>replay([...partial.moves,...tail]),e=>/ťah 8 · akcia 3[67]/.test(e.message))
 assert.deepEqual(partial,before)
 assert.deepEqual(replayInbox(partial).final,replayInbox(before).final)
})

test('B7.2e · the same turn 13 can pause, auto-restart or close without settling victory',()=>{
 const log={rules:attemptRules,entry,events:[]}
 const read=events=>replayInboxAttempts(reload({...log,events}))
 const {ticket,attempts,economy}=read([])
 const play=(moves,from=0)=>({type:'play',ticket,from,moves})
 const prefix=play(toFinalTurn)
 for(const [suffix,phase,outcome] of [
  [[['end']],'lost','loss'],
  [[['!0'],['end']],'active','draw'],
  [[['d'],['end']],'victory-pending','win'],
  [[['v',0],['d']],'victory-pending','win']
 ]){
  const moves=[...toFinalTurn,...suffix]
  const events=[prefix,play(suffix,toFinalTurn.length)]
  const result=read(events)
  assert.deepEqual(result,read([play(moves)]))
  assert.deepEqual(result.attempts[0],replay(moves))
  assert.equal(result.phase,phase)
  assert.equal(result.attempts[0].final.outcome,outcome)
  assert.deepEqual(result.economy,economy)
  assert.deepEqual(result.economy.wins.map(w=>w.boss),[1,2])
  assert.throws(()=>read([play([...moves,['end']])]),/skončil/)
  assert.throws(()=>read([...events,play([['end']],moves.length)]))
  if(outcome==='draw'){
   assert.deepEqual(result.attempts,[replay(moves),attempts[0]])
   assert.equal(result.ticket.attempt,2)
   assert.throws(()=>read([...events,{type:'retry',ticket:result.ticket}]))
   const again={...play(moves),ticket:result.ticket}
   const twice=read([...events,again])
   assert.equal(twice.ticket.attempt,3)
   assert.deepEqual(twice.attempts[2],attempts[0])
   assert.deepEqual(twice.economy,economy)
  }else if(outcome==='win'){
   assert.equal(result.ticket,null)
   assert.throws(()=>read([...events,{type:'retry',ticket}]),/porazený/)
  }else{
   assert.equal(result.attempts.length,1)
   const retry=read([...events,{type:'retry',ticket:result.ticket}])
   assert.deepEqual(retry.attempts[1],attempts[0])
  }
 }
})

test('B7.2e · a draw after a team revision restores the revised deck, then a loss can reopen the choice',()=>{
 const first={...entry,team:['oracle','ember','elixir'],reward:{kind:'NEW',key:'C',replace:'w'}}
 let log=loseInbox({rules:attemptRules,entry:first,events:[]})
 const read=()=>replayInboxAttempts(reload(log))
 const revise=({team,reward})=>log.events.push({type:'revise',ticket:read().ticket,team,reward})
 const original=read().economy
 revise(entry)
 const second=read()
 log.events.push({type:'play',ticket:second.ticket,from:0,moves:[...toFinalTurn,['!0'],['end']]})
 const restart=read()
 assert.equal(restart.ticket.attempt,3)
 assert.deepEqual(restart.attempts.map(a=>a.final.outcome),['loss','draw','active'])
 assert.deepEqual(restart.attempts[2],replay([]))
 assert.deepEqual(restart.economy,second.economy)
 log=loseInbox(log)
 revise(first)
 assert.deepEqual(read().economy,original)
 assert.deepEqual(read().attempts[3],replayInbox({rules:fightRules,entry:first,moves:[]}))
})
