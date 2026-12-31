import test from 'node:test'
import assert from 'node:assert/strict'
import {dashboardLog,finish} from './b7-dashboard-log.mjs'
import {rules as entryRules} from './b7-query-entry.mjs'
import {reserveEntry} from './b7-query-fixture.mjs'
import {rules,cycleRules,queryIntent,stepQueryCycle as step,replayQuery} from './b7-query.mjs'
import {verifyDeck} from './b7-query-cycle-check.mjs'

const entry={rules:entryRules,dashboard:finish(dashboardLog(),'win'),
 team:['aegis','ember','aurora'],reward:{kind:'II',key:'d'}}
const end=['end']
const log=(moves,source=entry)=>({rules:cycleRules,entry:source,moves})
const play=(moves,source)=>replayQuery(log(moves,source))
const cast=(s,...move)=>step(s,move).state

test('B7.4c · seed 47, JOIN splits once, DELETE hides one card for a single deal',()=>{
 const {steps,final}=play([end,end,end])
 const hidden=steps[1].state
 assert.deepEqual(steps.map(t=>t.result.strike.forces),[[11,0,11],[0,0,16],[12,0,0]])
 assert.deepEqual(hidden.heroes.hand,['g','Aurora-1','Aurora-0','h'])
 assert.equal(hidden.removed,'v')
 assert.throws(()=>cast(hidden,'v',0))
 assert.equal(final.removed,null)
 assert.deepEqual(final.heroes.hand,['p','d','w','Aurora-2','v'])
 assert.deepEqual(queryIntent(final).target,[1,2])
})

test('B7.4c · weakened JOIN uses opening order, not a redirected pair',()=>{
 const s=play([]).final
 s.opening.weak=true
 s.redirect=1
 assert.deepEqual(step(s,end).result.strike.forces,[9,0,10])
})

test('B7.4c · actual DELETE target needs eight blocked, even across a phase change',()=>{
 const s=play([end]).final
 const guarded=cast(s,'v',2)
 assert.equal(queryIntent(guarded).interrupted,true)
 assert.equal(step(guarded,end).state.heroes.hand.length,5)
 assert.equal(step(cast(s,'v',0),end).state.heroes.hand.length,4)
 guarded.heroes.team[2].shield=7
 guarded.opening.before=79
 guarded.heroes.boss=78
 guarded.actionLoss=[1]
 const next=step(guarded,end)
 assert.deepEqual([next.result.strike.phase,next.result.blocked,next.state.heroes.hand.length],[1,[0,0,7],4])
 assert.equal(queryIntent(next.state).phase,2)
})

test('B7.4c · ROLLBACK checks adjacency, restores only action losses and leaves fire damage intact',()=>{
 const s=play([end,end],reserveEntry('Hex')).final
 const a=cast(s,'Hex-0')
 const adjacent=cast(a,'Hex-3')
 const split=cast(cast(a,'h'),'Hex-3')
 assert.deepEqual([adjacent.actionLoss,split.actionLoss],[[5,5],[5,0,5]])
 assert.equal(queryIntent(adjacent).interrupted,true)
 assert.equal(step(adjacent,end).result.healed,0)
 const r=step(split,end)
 assert.deepEqual([r.result.interrupted,r.result.tick,r.result.healed,r.state.heroes.boss],[false,5,10,151])
 const blast=cast(cast(s,'h'),'u')
 assert.deepEqual(blast.actionLoss,[0,20])
 assert.equal(step(blast,end).result.healed,10)
})

test('B7.4c · neither Oracle redraw nor ultimate reaches the set-aside card',()=>{
 const s=play([end,end],reserveEntry('Oracle')).final
 s.heroes.charge=6
 const again=cast(cast(s,'Oracle-3','h'),'!2')
 assert.equal(again.removed,'a')
 assert.equal(again.heroes.hand.length,6)
 assert.ok(!again.heroes.hand.includes('a'))
 verifyDeck(again)
 verifyDeck(step(again,end).state)
})

test('B7.4c · restore every offset including a pending DELETE and preserve card-only boundary',()=>{
 const record=log([end,end,['Hex-0'],['h'],['Hex-3'],end],reserveEntry('Hex'))
 const {initial,steps,final}=replayQuery(record)
 for(let n=0;n<=record.moves.length;n++){
  const saved=replayQuery(JSON.parse(JSON.stringify({...record,moves:record.moves.slice(0,n)}))).final
  assert.deepEqual(saved,n?steps[n-1].state:initial)
  assert.deepEqual(record.moves.slice(n).reduce((s,m)=>step(s,m).state,saved),final)
 }
 assert.throws(()=>replayQuery({...record,rules}))
 assert.throws(()=>step(final,end),/cyklus/)
 assert.throws(()=>play([['end',0]]))
})
