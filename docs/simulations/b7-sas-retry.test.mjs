import test from 'node:test'
import assert from 'node:assert/strict'
import {sasLog,play,append,finish} from './b7-sas-log.mjs'
import {surrender} from './b7-sas-retry-check.mjs'
import {sasRewardsAfterLoss as rewards,previewSasChange as preview,replaySasAttempts as read} from './b7-sas-retry.mjs'
import {toTurn23,endings} from './b7-sas-endings.mjs'
import {sasIntent} from './b7-sas.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const start=sasLog(),first=read(start),lost=finish(start,'loss')
const last=x=>read(x).attempts.at(-1).final
const subs=['chronos','hex','volt']
const change=(log,team,reward)=>append(log,'revise',{team,reward})
const lose=log=>play(log,surrender(last(log)))

test('B7.5e · a simultaneous knockout restarts, a loss waits for confirmation',()=>{
 const draw=finish(start,'draw')
 assert.deepEqual(last(draw),last(start))
 assert.equal(read(draw).ticket.attempt,2)
 const down=finish(draw,'loss')
 assert.equal(read(down).phase,'lost')
 const resumed=read(reload(append(down,'retry')))
 assert.deepEqual(resumed.attempts.map(t=>t.final.outcome),['draw','loss','active'])
 assert.equal(resumed.ticket.attempt,3)
 assert.deepEqual(resumed.economy,first.economy)
 assert.deepEqual(resumed.attempts[2].initial,first.attempts[0].initial)
})

test('B7.5e · changing all three slots preserves injuries, earlier purchases and the kitchen',()=>{
 const {ticket}=read(lost)
 assert.deepEqual(rewards(lost,ticket,subs),[])
 const changed=change(lost,subs,null)
 const peek=preview(lost,changed.events.at(-1))
 assert.deepEqual(peek,last(changed))
 assert.deepEqual(peek.heroes.team.map(t=>[t.id,t.hp,t.max]),[['chronos',16,24],['hex',29,29],['volt',30,30]])
 assert.equal(sasIntent(peek).primary,2)
 assert.deepEqual(read(changed).economy.claims,first.economy.claims.slice(0,-1))
 assert.deepEqual(read(changed).economy.wins,first.economy.wins)
 assert.deepEqual(read(changed).economy.health,first.economy.health)
 peek.heroes.hand.length=0
 const restored=change(lose(changed),start.entry.team,start.entry.reward)
 assert.deepEqual(last(restored),last(start))
 assert.deepEqual(read(restored).economy,first.economy)
 assert.throws(()=>read(change(lost,subs,start.entry.reward)))
 assert.throws(()=>read(change(lost,start.entry.team,null)))
})

test('B7.5e · after an empty choice only a continuing winner can claim the new card',()=>{
 const bare=sasLog({...start.entry,team:subs,reward:null})
 const down=lose(bare),team=['aegis','volt','chronos']
 const reward={kind:'NEW',key:'A',replace:'g'}
 const swapped=change(down,team,reward)
 assert.deepEqual(last(swapped),last(sasLog({...start.entry,team,reward})))
 assert.deepEqual(read(change(lose(swapped),subs,null)).economy,read(bare).economy)
 assert.throws(()=>read(change(down,team,{kind:'II',key:'Volt-0'})))
 assert.throws(()=>read(change(down,['aegis','ember','volt'],reward)))
})

test('B7.5e · only the first five challenges are available, closed visits invalidate commands',()=>{
 const list=append(lost,'challenges'),visit=append(list,'select',{boss:5})
 assert.deepEqual(read(list).pause.bosses,[1,2,3,4,5])
 const back=append(append(visit,'menu'),'resume')
 assert.deepEqual(last(back),last(lost))
 assert.throws(()=>read(append(back,'retry',{ticket:read(lost).ticket})),/stale-attempt/)
 assert.throws(()=>read(append(list,'select',{boss:6})),/unavailable-boss/)
 assert.throws(()=>read(append(visit,'retry')),/wrong-phase/)
 assert.throws(()=>read(append(back,'revise',{team:subs,reward:null,kitchen:{kind:'heal'}})))
})

test('B7.5e · old events, injected outcomes and duplicate final commands are rejected',()=>{
 const retried=append(lost,'retry'),partial=play(retried,toTurn23)
 const complete=play(reload(partial),endings.win)
 assert.equal(read(complete).phase,'victory-pending')
 assert.equal(read(complete).economy.wins.length,5)
 for(const x of [append(partial,'play',{from:0,moves:endings.win}),
  append(partial,'play',{from:toTurn23.length,moves:endings.win,ticket:first.ticket}),
  append(complete,'retry'),append(lost,'retry',{reward:null}),append(start,'win'),
  append(start,'loss'),append(start,'draw'),play(lost,[['end']]),play(start,[]),
  {...complete,events:complete.events.concat(complete.events.at(-1))},{...complete,hp:[]}])
  assert.throws(()=>read(x))
})
