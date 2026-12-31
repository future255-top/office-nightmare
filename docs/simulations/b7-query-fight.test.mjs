import test from 'node:test'
import assert from 'node:assert/strict'
import {queryEntry,toTurn19,endings} from './b7-query-endings.mjs'
import {reserveEntry} from './b7-query-fixture.mjs'
import {rules,cycleRules,fightRules,queryIntent,stepQueryFight as step,replayQuery} from './b7-query.mjs'

const entry=queryEntry()
const end=['end']
const log=moves=>({rules:fightRules,entry,moves})
const play=moves=>replayQuery(log(moves))
const reload=x=>JSON.parse(JSON.stringify(x))
const hp=s=>s.heroes.team.map(h=>h.hp)

test('B7.4d · seed 47, three legal endings from a last survivor with 1 HP',()=>{
 const fork=play(toTurn19).final
 assert.deepEqual([fork.heroes.turn,hp(fork),fork.heroes.boss],[19,[1,0,0],19])
 assert.deepEqual(queryIntent(fork).forces,[13,0,0])
 for(const [name,tail] of Object.entries(endings)){
  const moves=toTurn19.concat(tail)
  const {final,steps}=replayQuery(reload(log(moves)))
  assert.deepEqual([final.outcome,final.opening,queryIntent(final)],[name,null,null])
  assert.deepEqual(hp(final),name==='win'?[1,0,0]:[0,0,0])
  assert.equal(final.heroes.boss,name==='loss'?19:0)
  const r=steps.at(-1).result
  if(name==='win')assert.equal(r,null)
  if(name==='draw')assert.deepEqual([r.reflected,r.loss,r.after.pendingDelete],[8,[1,0,0],false])
  assert.throws(()=>play(moves.concat([end])),/skončil/)
  assert.throws(()=>step(final,['d']),/skončil/)
 }
})

test('B7.4d · all decision offsets can resume through death, reshuffles and phase change',()=>{
 const moves=toTurn19.concat(endings.draw)
 const {initial,steps,final}=play(moves)
 for(let n=0;n<=moves.length;n++){
  const saved=replayQuery(reload(log(moves.slice(0,n)))).final
  assert.deepEqual(saved,n?steps[n-1].state:initial)
  assert.deepEqual(moves.slice(n).reduce((s,m)=>step(s,m).state,saved),final)
 }
})

test('B7.4d · phase fixed at 79, next DELETE at 78 or below, no stale effects on the next cycle',()=>{
 const s=play([]).final
 s.opening.before=s.opening.boss=s.heroes.boss=79
 const hit=step(s,['d']).state
 assert.equal(queryIntent(hit).phase,1)
 const next=step(hit,end).state
 assert.deepEqual([queryIntent(next).name,queryIntent(next).force],['DELETE',19])
 assert.deepEqual([next.actionLoss,next.previousHero,next.previousDirect],[[],null,0])
 const at=play([]).final
 at.opening.before=at.opening.boss=at.heroes.boss=78
 assert.deepEqual(queryIntent(at).forces,[13,0,13])
})

test('B7.4d · phase-two ROLLBACK caps healing at 14 and cannot undo lethal fire',()=>{
 const s=replayQuery({rules:fightRules,entry:reserveEntry('Hex'),moves:[end,end]}).final
 s.opening.before=s.opening.boss=s.heroes.boss=78
 const heated=step(s,['h']).state
 const blast=step(heated,['u']).state
 assert.deepEqual(blast.actionLoss,[0,20])
 const healed=step(blast,end)
 assert.deepEqual([healed.result.healed,healed.state.heroes.boss],[14,72])
 heated.opening.before=heated.opening.boss=heated.heroes.boss=5
 const lethal=step(heated,end)
 assert.deepEqual([lethal.result.strike,lethal.result.healed,lethal.state.outcome],[null,0,'win'])
 assert.deepEqual(lethal.state.heroes.hand,[])
})

test('B7.4d · older version limits still apply and all versions reject forged results',()=>{
 const prefix=toTurn19.slice(0,12)
 assert.deepEqual(play(prefix),replayQuery({...log(prefix),rules:cycleRules}))
 for(const version of [cycleRules,rules])assert.throws(()=>replayQuery({...log(toTurn19),rules:version}))
 for(const patch of [{outcome:'win'},{actionLoss:[]},{moves:[['end',1]]},{rules:'other'}])
  assert.throws(()=>replayQuery({...log(toTurn19),...patch}))
})
