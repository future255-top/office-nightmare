import test from 'node:test'
import assert from 'node:assert/strict'
import {beforeKeeperDraw,hydraSteps,testKeeper} from '../../v2/live/replay.mjs'
import {retryRun} from '../../v2/live/combat.mjs'
import {afterHydra,fight} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'
import {loadModels} from './b4-turns.mjs'
import {rules as hydraRules} from './b7-hydra.mjs'
import {rules as entryRules} from './b7-keeper-entry.mjs'
import {keeperIntent,startKeeperFight,stepKeeper} from './b7-keeper.mjs'
import {checkKeeper,fightRecord} from './b7-keeper-fight-check.mjs'
import {rules,replayAttempts,previewChange} from './b7-keeper-retry.mjs'

const [,model]=await loadModels()
const core=['aegis','chronos','ember']
const first=core.with(0,'elixir'),third=core.with(2,'elixir')
const ii={kind:'II',key:'a'},swap={kind:'NEW',replace:'g',key:'A'}
const reload=data=>JSON.parse(JSON.stringify(data))
const hp=s=>s.heroes.team.map(h=>h.hp)
const draw=[...beforeKeeperDraw,'end'].map(key=>[key])
const initial=(team=core,reward=ii,seed=47,rescue='elixir')=>({
 rules,campaignNo:8,events:[],entry:{rules:entryRules,team,reward,
  hydra:{rules:hydraRules,seed,rescue,moves:seed===47?hydraSteps.map(k=>[k]):
   afterHydra(seed,'Elixir','firstTwo').hydra.moves}}
})
const read=record=>replayAttempts(reload(record),model)
const append=(record,event)=>({...record,events:[...record.events,event]})
const play=(record,moves)=>{
 const {ticket,attempts}=read(record)
 return append(record,{type:'play',ticket,from:attempts.at(-1).steps.length,moves})
}
const lose=record=>{
 const moves=[]
 let s=read(record).attempts.at(-1).final
 while(s.outcome==='active'&&moves.length<40){
  moves.push(['end'])
  s=stepKeeper(s,['end'],model).state
 }
 assert.equal(s.outcome,'loss')
 return play(record,moves)
}
const choose=(record,team,reward)=>({type:'revise',ticket:read(record).ticket,team,reward})

test('B7.1f · simultaneous knockout on 47 automatically restores exactly one paid entry',()=>{
 const r=initial(),start=read(r)
 const before=play(r,draw.slice(0,-1))
 const last=read(before).attempts[0].final
 assert.deepEqual([last.heroes.boss,hp(last)],[4,[1,0,0]])
 const resumed=play(before,[['end']])
 const next=read(resumed)
 assert.deepEqual(next,read(play(r,draw)))
 assert.equal(next.phase,'active')
 assert.equal(next.ticket.attempt,2)
 assert.equal(next.attempts.length,2)
 assert.equal(next.attempts[0].final.outcome,'draw')
 assert.deepEqual(next.attempts[1].initial,start.attempts[0].initial)
 assert.deepEqual(next.economy,start.economy)
 assert.deepEqual(next.economy.wins.map(w=>w.boss),[1])
 assert.equal(next.economy.claims.length,1)
 assert.deepEqual(next.attempts[1].initial.heroes.hand,retryRun(testKeeper(0)).s.hand)
 assert.throws(()=>read(append(resumed,{type:'retry',ticket:next.ticket})))
})

test('B7.1f · on 1028 a preview changes the target, fees and swapped spell only in the proposed battle',()=>{
 const r=lose(initial(first,ii,1028)),lost=read(r)
 assert.equal(lost.phase,'lost')
 const decision=choose(r,third,swap)
 const preview=previewChange(r,decision,model)
 assert.deepEqual(hp(preview),[24,15,32])
 assert.deepEqual(keeperIntent(preview).target,[2])
 assert.deepEqual(read(r),lost)
 const confirmed=read(append(r,decision))
 assert.deepEqual(confirmed.attempts[1].initial,preview)
 assert.deepEqual(confirmed.attempts[1].initial,startKeeperFight({...r.entry,team:third,reward:swap}))
 assert.equal(confirmed.economy.claims.length,1)
 assert.deepEqual(confirmed.economy.transfer.map(r=>[r.before,r.give,r.receive]),[[24,0,4],[17,2,0],[34,2,0]])
})

test('B7.1f · two injuries and two manual retries keep the original transfer, RNG and intent',()=>{
 let r=initial(core,ii,1028,'oracle')
 const start=read(r)
 assert.deepEqual(hp(start.attempts[0].initial),[24,9,14])
 for(const n of [2,3]){
  const failed=lose(r),lost=read(failed)
  assert.equal(lost.phase,'lost')
  assert.deepEqual(lost.economy,start.economy)
  r=append(failed,{type:'retry',ticket:lost.ticket})
  const next=read(r)
  assert.equal(next.ticket.attempt,n)
  assert.deepEqual(next.economy,start.economy)
  assert.deepEqual(next.attempts.at(-1),start.attempts[0])
 }
})

test('B7.1f · changing a card alone or returning to the first trio never stacks recovery',()=>{
 let r=initial(first,ii,1028)
 const original=reload(r)
 for(const [team,reward] of [[third,ii],[third,swap],[first,ii]]){
  const failed=lose(r),event=choose(failed,team,reward)
  r=append(failed,event)
  const next=read(r),fresh=read(initial(team,reward,1028))
  assert.deepEqual(next.economy,fresh.economy)
  assert.deepEqual(next.attempts.at(-1),fresh.attempts[0])
  assert.throws(()=>read(append(lose(r),event)),/stale-attempt/)
 }
 assert.deepEqual(r.entry,original.entry)
 assert.deepEqual(read(r).economy,read(original).economy)
})

test('B7.1f · a win with a revised reward advances B5 once, using the final team',()=>{
 const r=lose(initial(first,ii,1028))
 const chosen=append(r,choose(r,third,swap))
 const {reward,hydra}=afterHydra(1028,'Elixir','firstTwo')
 const run=rewardEntries(reward,3).runs['*g']
 const record=fightRecord(run,hydra.moves,fight(run).moves)
 const log=play(chosen,record.moves),before=reload(log)
 const won=replayAttempts(log,model)
 assert.deepEqual(log,before)
 assert.deepEqual(won,read(before))
 assert.equal(won.phase,'won')
 assert.equal(won.ticket,null)
 assert.equal(won.attempts.length,2)
 checkKeeper(run,record,model,won.attempts[1])
 assert.equal(won.economy.claims.length,1)
 assert.deepEqual(won.economy.wins.map(w=>w.boss),[1,2])
 assert.deepEqual(won.economy.wins.at(-1).participants,third)
 // The final slots are Aegis, Chronos and Elixir. Health persists by ID,
 // including the injured reserve and the new rescue.
 assert.deepEqual(hp(won.attempts[1].final),[21,0,9])
 assert.deepEqual(won.economy.health,{
  aegis:{hp:35,wound:false,down:false},chronos:{hp:16,wound:true,down:true},
  ember:{hp:14,wound:true,down:false},elixir:{hp:22,wound:false,down:false},
  oracle:{hp:30,wound:false,down:false}
 })
 assert(!won.economy.entry&&!won.economy.transfer)
 assert.throws(()=>read(append(log,log.events.at(-1))))
 assert.throws(()=>read(append(log,log.events[1])),/finished/)
 assert.throws(()=>read(append(log,{type:'retry',ticket:null})),/finished/)
 assert.equal(replayAttempts(log).phase,'won')
})

test('B7.1f · only the next batch in an active attempt may advance combat',()=>{
 const r=initial(),part=play(r,draw.slice(0,2)),event=part.events[0]
 const restarted=play(r,draw),failed=lose(r)
 for(const stale of [part,restarted,failed,initial(core,swap),{...r,campaignNo:9}])
  assert.throws(()=>read(append(stale,event)),/Neaktuálny/)
 for(const change of [{from:1},{moves:[]},{moves:[...draw,['end']]},{life:[1,1,1]},{type:'win'}])
  assert.throws(()=>read(append(r,{...event,...change})))
 assert.throws(()=>read(append(r,{type:'retry',ticket:event.ticket})),/wrong-phase/)
 const decision=choose(failed,core,swap)
 assert.throws(()=>previewChange(r,decision,model),/stale-attempt/)
 assert.throws(()=>read(append(failed,{type:'retry',ticket:event.ticket})),/stale-attempt/)
})

test('B7.1f · no imported outcome, altered ledger, unavailable hero or invented prize',()=>{
 const r=initial(),lost=lose(r)
 for(const invalid of [{...r,campaignNo:0},{...r,rules:entryRules},{...r,economy:{}},
   {...r,entry:{...r.entry,board:{}}},{...r,entry:{...r.entry,rules}},
   {...r,entry:{...r.entry,hydra:{...r.entry.hydra,moves:[]}}}])
  assert.throws(()=>read(invalid))
 for(const [team,reward] of [[core.with(0,'oracle'),ii],[core.with(1,'aegis'),ii],
   [third,{kind:'II',key:'l'}],[third,{kind:'NEW',replace:'l',key:'E'}],
   [core,{...ii,tier:'III'}],[core,{...swap,replace:'a'}],[core,{...swap,key:'g'}]]){
  const choice=choose(lost,team,reward)
  assert.throws(()=>read({...r,entry:{...r.entry,team,reward}}))
  assert.throws(()=>previewChange(lost,choice,model))
  assert.throws(()=>read(append(lost,choice)))
 }
 const decision=choose(lost,core,swap)
 for(const extra of [{seed:47},{cost:0},{hp:[34,28,30]},{result:'win'}])
  assert.throws(()=>read(append(lost,{...decision,...extra})))
})
