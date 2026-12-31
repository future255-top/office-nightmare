import test from 'node:test'
import assert from 'node:assert/strict'
import {resolveBossTurn} from './b3-abilities.mjs'
import * as inbox from './b4/inbox.mjs'
import {stepAttempt} from './b5/retry.mjs'
import {rules as keeperRules,replayAttempts} from './b7-keeper-retry.mjs'
import {rules,prepareInbox,startInbox} from './b7-inbox-entry.mjs'
import {keeperLog} from './b7-inbox-entry-check.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const second={kind:'II',key:'A'}
const team=['aegis','ember','oracle']
const log1028=()=>keeperLog(1028,'Elixir',3,'*g')
const input=()=>({rules,keeper:log1028(),team,reward:second})

test('B7.2a · real Keeper win carries an earlier swap, the benched wound and a new rescue',()=>{
 const record=input(),before=reload(record)
 const stop=prepareInbox(record.keeper)
 assert.equal(stop.teams.length,4)
 assert.ok(stop.teams.every(ids=>!ids.includes('chronos')))
 assert.deepEqual(stop.rewards(team).map(r=>r.key).sort(),['A','d','v'])
 const preview=stop.preview(team,second)
 const start=startInbox(reload(record))
 assert.deepEqual(start,stop.start(team,second))
 assert.deepEqual(start.plan,preview)
 assert.deepEqual(record,before)
 assert.deepEqual(start.route.slice(0,2),['elixir','oracle'])
 assert.deepEqual(start.first.heroes.team.map(h=>[h.id,h.hp,h.max]),
  [['aegis',35,48],['ember',14,21],['oracle',30,30]])
 assert.deepEqual(start.attempt.economy.health.chronos,{hp:16,wound:true,down:true})
 assert.deepEqual(start.attempt.economy.health.elixir,{hp:22,wound:false,down:false})
 assert.deepEqual(start.deck.find(c=>c.slot==='g'),{slot:'g',id:'aegis-sklad',key:'A',tier:'II'})
 assert.equal(start.attempt.economy.claims.length,2)
 assert.deepEqual(start.announcement.target,[0])
 assert.equal(start.announcement.name,'Duplicitné správy')
 assert.equal(start.announcement.outgoingSpam,1)
 assert.equal(start.first.opening.spam,0)
})

test('B7.2a · B3 and B4 can consume the opening without touching the paid entry',()=>{
 const entry=startInbox(input()),before=reload(entry)
 const {heroes,opening}=entry.first
 const turn=resolveBossTurn(heroes,inbox,opening)
 assert.deepEqual(turn.result.strike,entry.announcement)
 assert.deepEqual(turn.opening.life,[20,14,30])
 assert.equal(turn.opening.spam,1)
 assert.equal(turn.heroes.turn,2)
 assert.deepEqual(entry,before)
})

test('B7.2a · two casualties leave exactly one trio and no emergency payment',()=>{
 const stop=prepareInbox(keeperLog(47,'Elixir',1,'+u'))
 assert.equal(stop.teams.length,1)
 const trio=['elixir','aegis','oracle']
 assert.deepEqual(new Set(stop.teams[0]),new Set(trio))
 assert.deepEqual(stop.rewards(trio).map(r=>r.key).sort(),['E','E','l','t','x'])
 const {plan,first,attempt}=stop.start(trio,{kind:'II',key:'l'})
 assert.deepEqual(plan.emergency,[])
 assert.deepEqual(plan.rest,['chronos','ember'])
 assert.deepEqual(first.heroes.team.map(h=>h.hp),[21,40,30])
 assert.ok(attempt.economy.transfer.every(p=>!p.give&&!p.receive))
 assert.throws(()=>stop.rewards(['elixir','chronos','oracle']))
 assert.throws(()=>stop.start(trio,{kind:'II',key:'v'}))
 assert.throws(()=>stop.preview(trio,{kind:'II',key:'Oracle-0'}))
})

test('B7.2a · same physical deal after a swap, with isolated retry state',()=>{
 const stop=prepareInbox(keeperLog(47,'Elixir',0,'+g'))
 assert.equal(stop.teams.length,10)
 const trio=['ember','aegis','chronos']
 const s=stop.start(trio,{kind:'II',key:'r'})
 const t=stop.start(trio,{kind:'NEW',replace:'r',key:'B'})
 assert.deepEqual(t.attempt.entry.board,s.attempt.entry.board)
 assert.deepEqual(s.first.heroes.hand,['r','u','w','d','a'])
 assert.deepEqual(t.first.heroes.hand,['B','u','w','d','a'])
 assert.deepEqual(t.first.heroes.pile,['h','g','v','p'])
 assert.deepEqual(t.first.opening.openingHand.map(c=>c.owner),[2,2,0,1,2])
 assert.equal(t.first.rng,366178839)
 assert.equal(t.deck.find(c=>c.slot==='g').tier,'II')
 assert.equal(t.deck.find(c=>c.slot==='r').tier,'I')
 assert.deepEqual(t.announcement.target,[1])
 assert.notDeepEqual(t.ticket,s.ticket)
 assert.equal(stepAttempt(t.attempt,{type:'loss',ticket:s.ticket}).reason,'stale-attempt')
 const initial=reload(t)
 t.first.heroes.hand.pop()
 t.first.opening.openingHand[0].owner=0
 t.announcement.target[0]=0
 t.deck[0].key='x'
 const loss=stepAttempt(reload(t.attempt),{type:'loss',ticket:t.ticket})
 const retry=stepAttempt(reload(loss.state),{type:'retry',ticket:loss.result.ticket})
 assert.deepEqual(retry.state.entry,initial.attempt.entry)
 assert.deepEqual(retry.state.economy,initial.attempt.economy)
 assert.deepEqual(stop.start(trio,{kind:'NEW',replace:'r',key:'B'}),initial)
})

test('B7.2a · party order breaks a tie in HP, every owner follows the actual slot',()=>{
 const stop=prepareInbox(keeperLog(47,'Elixir',0,'+v'))
 for(const trio of [team,['oracle','aegis','ember'],['ember','oracle','aegis']]){
  const {first,announcement}=stop.start(trio,{kind:'II',key:'h'})
  const i=trio.findIndex(h=>h!=='ember')
  assert.deepEqual(announcement.target,[i])
  assert.equal(first.opening.life[i],30)
  assert.deepEqual(first.opening.openingHand.map(c=>c.id),first.heroes.hand)
  assert.deepEqual(first.opening.openingHand.map(c=>c.owner),[2,2,0,1,2])
 }
})

test('B7.2a · every rescue route admits both recruits, with no prize for spectators',()=>{
 for(const id of ['Elixir','Oracle','Hex','Volt','Aurora','Nexus','Nox']){
  const keeper=keeperLog(47,id,0,'+g')
  const recruits=[id.toLowerCase(),id==='Elixir'?'oracle':'elixir']
  const trio=[...recruits,'aegis']
  const stop=prepareInbox(keeper)
  const before=stop.rewards(trio)
  assert.deepEqual(before.map(r=>r.key).sort(),['A','A','d','v'])
  assert.deepEqual(before.filter(r=>r.kind==='NEW').map(r=>r.replace),['v','g'])
  // d is the last attack. Redirecting damage cannot replace it.
  assert.throws(()=>stop.start(trio,{kind:'NEW',replace:'d',key:'A'}),/Neplatná odmena/)
  const entry=stop.start(trio,{kind:'II',key:'v'})
  assert.deepEqual(entry.route.slice(0,2),recruits)
  assert.deepEqual(entry.first.heroes.team.map(h=>h.id),trio)
  assert.equal(entry.first.heroes.charge,0)
  assert.equal(entry.first.heroes.energy,4)
  assert.deepEqual(entry.first.heroes.fire,[])
  assert.deepEqual(entry.first.opening.sh,[0,0,0])
  assert.equal(entry.deck.length,9)
  assert.equal(new Set([...entry.first.heroes.hand,...entry.first.heroes.pile]).size,9)
  assert.deepEqual(entry.deck.filter(c=>c.tier==='II').map(c=>c.key),['v','g'])
  assert.deepEqual(entry.attempt.economy.wins.map(w=>w.boss),[1,2])
 }
})

test('B7.2a · a revised Keeper win has the same Inbox deal without a second recovery',()=>{
 const loss=keeperLog(1028,'Elixir',1,'+a')
 const failed=replayAttempts(loss),won=log1028()
 assert.equal(failed.phase,'lost')
 const changed=reload(loss)
 changed.events.push({type:'revise',ticket:failed.ticket,team:won.entry.team,reward:won.entry.reward})
 assert.throws(()=>prepareInbox(changed),/víťazstvo/)
 changed.events.push({...won.events[0],ticket:replayAttempts(changed).ticket})
 const actual=startInbox({...input(),keeper:reload(changed)})
 assert.deepEqual(actual,startInbox(input()))
 assert.equal(actual.attempt.economy.claims.length,2)
 assert.equal(actual.plan.points,0)
 assert.deepEqual(actual.plan.rows.map(row=>[row.before,row.give,row.receive]),[[35,0,0],[14,0,0],[30,0,0]])
})

test('B7.2a · reject an unfinished or lost Keeper, a supplied board and stale choices',()=>{
 const data=input(),lost=keeperLog(1028,'Elixir',1,'+a')
 for(const invalid of [{...data,rules:keeperRules},{...data,keeper:lost},
  {...data,keeper:{...data.keeper,events:[]}},{...data,keeper:{...lost,phase:'won'}}])
  assert.throws(()=>startInbox(invalid))
 for(const extra of [{ticket:{}},{seed:47},{life:[23,23,23]},{claims:[]},{economy:{}},
  {board:{}},{route:['hex','volt']},{openings:2}])
  assert.throws(()=>startInbox({...data,...extra}))
 const stop=prepareInbox(data.keeper),original=stop.start(team,second)
 stop.teams.length=0
 const offered=stop.rewards(team)
 offered[0].key='E'
 const preview=stop.preview(team,second)
 preview.rows[0].hp=99
 for(const invalid of [['aegis','oracle','oracle'],['aegis','ember','nox'],['aegis','chronos','ember'],[]])
  assert.throws(()=>stop.start(invalid,second),/zostava/)
 for(const invalid of [null,{kind:'II',key:'g'},{kind:'II',key:'w'},{kind:'II',key:'Oracle-0'},
  {kind:'NEW',key:'A',replace:'g'},{...second,tier:'III'},{kind:'II',key:'l'}]){
  assert.throws(()=>stop.preview(team,invalid),/odmena/)
  assert.throws(()=>stop.start(team,invalid),/odmena/)
 }
 assert.deepEqual(stop.start(team,second),original)
})
