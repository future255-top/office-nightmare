import test from 'node:test'
import assert from 'node:assert/strict'
import {queryLog,play,append,finish} from './b7-query-log.mjs'
import {surrender} from './b7-query-retry-check.mjs'
import {queryRewardsAfterLoss as rewards,previewQueryChange as preview,replayQueryAttempts as read} from './b7-query-retry.mjs'
import {toTurn19,endings} from './b7-query-endings.mjs'

const start=queryLog(),initial=read(start),lost=finish(start,'loss')
const last=x=>read(x).attempts.at(-1).final
const reload=x=>JSON.parse(JSON.stringify(x))
const empty=['oracle','hex','aurora']
const original={team:start.entry.team,reward:start.entry.reward}
const revise=(x,team,reward)=>append(x,'revise',{team,reward})
const lose=x=>play(x,surrender(last(x)))

test('B7.4e · draw opens another identical deal, defeat waits for retry',()=>{
 const draw=finish(start,'draw')
 assert.deepEqual(last(draw),last(start))
 assert.equal(read(draw).ticket.attempt,2)
 const down=finish(draw,'loss')
 assert.equal(read(down).phase,'lost')
 const resumed=read(reload(append(down,'retry')))
 assert.deepEqual(resumed.attempts.map(t=>t.final.outcome),['draw','loss','active'])
 assert.equal(resumed.ticket.attempt,3)
 assert.deepEqual(resumed.economy,initial.economy)
 assert.deepEqual(resumed.attempts[2].initial,initial.attempts[0].initial)
})

test('B7.4e · switching to three reserves cancels only the fourth reward and can be reversed',()=>{
 const {ticket}=read(lost)
 assert.deepEqual(rewards(lost,ticket,empty),[])
 const changed=revise(lost,empty,null)
 const peek=preview(lost,changed.events.at(-1))
 assert.deepEqual(peek,last(changed))
 assert.deepEqual(read(changed).economy.claims,initial.economy.claims.slice(0,2))
 assert.deepEqual(read(changed).economy.wins,initial.economy.wins)
 assert.deepEqual(read(changed).economy.health,initial.economy.health)
 const restored=append(lose(changed),'revise',original)
 assert.deepEqual(last(restored),last(start))
 assert.deepEqual(read(restored).economy,initial.economy)
 assert.throws(()=>read(revise(lost,empty,original.reward)))
 assert.throws(()=>read(revise(lost,original.team,null)))
})

test('B7.4e · an initially empty claim still allows a later earned swap',()=>{
 const alt=queryLog({...start.entry,team:empty,reward:null})
 const down=lose(alt),team=['aurora','aegis','ember']
 const reward={kind:'NEW',key:'A',replace:'g'}
 const swapped=revise(down,team,reward)
 assert.deepEqual(last(swapped),last(queryLog({...start.entry,team,reward})))
 assert.deepEqual(last(revise(lose(swapped),empty,null)),last(alt))
})

test('B7.4e · closed visits invalidate commands, only bosses one to four available',()=>{
 const list=append(lost,'challenges'),visit=append(list,'select',{boss:4})
 assert.deepEqual(read(list).pause.bosses,[1,2,3,4])
 const back=append(append(visit,'menu'),'resume')
 assert.deepEqual(last(back),last(lost))
 assert.throws(()=>read(append(back,'retry',{ticket:read(lost).ticket})),/stale-attempt/)
 assert.throws(()=>read(append(list,'select',{boss:5})),/unavailable-boss/)
 assert.throws(()=>read(append(visit,'retry')),/wrong-phase/)
 assert.throws(()=>read(append(back,'revise',{...original,kitchen:{kind:'heal'}})))
 assert.throws(()=>read(revise(back,['aegis','chronos','ember'],original.reward)))
})

test('B7.4e · strict move offsets and ticket identity survive the 19th turn',()=>{
 const retried=append(lost,'retry'),partial=play(retried,toTurn19)
 const complete=play(reload(partial),endings.win)
 assert.equal(read(complete).phase,'victory-pending')
 assert.equal(read(complete).economy.wins.length,4)
 for(const x of [append(partial,'play',{from:0,moves:endings.win}),
  append(partial,'play',{from:toTurn19.length,moves:endings.win,ticket:initial.ticket}),
  append(complete,'retry'),append(lost,'retry',{reward:null}),append(start,'win'),
  append(start,'loss'),append(start,'draw'),play(lost,[['end']]),play(start,[]),{...complete,hp:[]}])
  assert.throws(()=>read(x))
})
