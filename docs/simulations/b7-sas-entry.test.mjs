import test from 'node:test'
import assert from 'node:assert/strict'
import {queryLog,finish} from './b7-query-log.mjs'
import {settleQuery} from './b7-query-retry.mjs'
import {rules,prepareSas,startSas} from './b7-sas-entry.mjs'

const query=finish(queryLog(),'win'),stop=prepareSas(query)
const team=['aegis','chronos','volt'],reward={kind:'NEW',key:'A',replace:'g'}
const record={rules,query,team,reward}
const reload=x=>JSON.parse(JSON.stringify(x))

test('B7.5a · five rescues, old wound, fifth reward and the exact slot permutation',()=>{
 const next=startSas(reload(record))
 assert.equal(stop.teams.length,20)
 assert.deepEqual(next.first.heroes.team.map(h=>[h.id,h.hp,h.max]),[
  ['aegis',25,48],['chronos',16,24],['volt',30,30]])
 assert.deepEqual(next.first.heroes.hand,['Volt-0','r','d','A','a'])
 assert.deepEqual(next.first.heroes.pile,['Volt-2','u','Volt-1','v'])
 assert.deepEqual(next.announcement.forces,[0,0,13])
 assert.deepEqual(next.announcement.playerTargets,['boss'])
 assert.deepEqual(next.plan.rest,['ember','aurora'])
 assert.equal(next.ticket.boss,6)
 assert.equal(next.attempt.economy.claims.at(-1).after,5)
 assert.equal(next.attempt.economy.claims.at(-1).order.replace,'aegis-zaloha')
})

test('B7.5a · preview and changing order cannot mutate the confirmed entrance',()=>{
 const before=stop.start(team,reward),plan=stop.preview(team,reward)
 assert.deepEqual(plan,before.plan)
 plan.rows[0].hp=0
 const copy=stop.start(team,reward)
 copy.first.opening.minions[0]=6
 copy.first.heroes.hand.pop()
 stop.teams.pop()
 assert.deepEqual(stop.start(team,reward),before)
 assert.equal(stop.start(['volt','aegis','chronos'],reward).announcement.primary,0)
})

test('B7.5a · no fifth claim without continuing fighters, no bonus for the fifth rescue',()=>{
 const subs=['oracle','hex','volt']
 assert.deepEqual(stop.rewards(subs),[])
 const next=stop.start(subs,null)
 assert.deepEqual(next.attempt.economy.claims,settleQuery(query).economy.claims)
 assert.throws(()=>stop.start(subs,reward))
 assert.throws(()=>stop.start(team,null))
 for(const key of ['Volt-0','r','g'])assert.throws(()=>stop.start(team,{kind:'II',key}))
 for(const id of ['ember','aurora','nox','aegis'])assert.throws(()=>stop.rewards(['aegis','volt',id]))
})

test('B7.5a · refuse early, closed or fabricated records and foreign rewards',()=>{
 for(const patch of [{rules:'old'},{minions:[6,6]},{ticket:{}},{hp:[]},{reward:undefined},
  {query:queryLog()},{query:finish(queryLog(),'loss')},{query:finish(queryLog(),'draw')},
  {query:settleQuery(query)},{reward:{kind:'II',key:'h'}}])
  assert.throws(()=>startSas({...record,...patch}))
})
