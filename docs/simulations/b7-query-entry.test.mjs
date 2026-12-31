import test from 'node:test'
import assert from 'node:assert/strict'
import {dashboardLog,finish} from './b7-dashboard-log.mjs'
import {rules,prepareQuery,startQuery} from './b7-query-entry.mjs'
import {settleDashboard} from './b7-dashboard-retry.mjs'

const dashboard=finish(dashboardLog(),'win')
const team=['aegis','ember','aurora']
const reward={kind:'NEW',key:'A',replace:'g'}
const record={rules,dashboard,team,reward}
const stop=prepareQuery(dashboard)
const reload=x=>JSON.parse(JSON.stringify(x))

test('B7.4a · Aegis swaps an upgraded card, opening targets the two highest current HP',()=>{
 const next=startQuery(reload(record))
 assert.equal(stop.teams.length,20)
 assert.deepEqual(next.first.heroes.hand,['d','Aurora-0','Aurora-1','A','h'])
 assert.deepEqual(next.first.opening.life,[26,17,34])
 assert.deepEqual(next.first.heroes.pile,['Aurora-2','v','w','p'])
 assert.deepEqual(next.announcement.target,[2,0])
 assert.deepEqual(next.announcement.forces,[11,0,11])
 assert.deepEqual(next.plan.rest,['chronos'])
 assert.equal(next.ticket.boss,5)
 assert.equal(next.attempt.economy.claims.at(-1).order.replace,'aegis-zaloha')
})

test('B7.4a · three substitutes require an explicit empty choice and incur no new claim',()=>{
 const subs=['oracle','hex','aurora']
 assert.deepEqual(stop.rewards(subs),[])
 const next=stop.start(subs,null)
 assert.deepEqual(next.attempt.economy.claims,settleDashboard(dashboard).economy.claims)
 assert.deepEqual(next.plan.purchases,[])
 assert.deepEqual(next,startQuery({...record,team:subs,reward:null}))
 assert.throws(()=>stop.start(subs,reward))
 assert.throws(()=>stop.start(subs))
 assert.throws(()=>stop.start(team,null))
})

test('B7.4a · no reward for a new rescue or an absent winner, no bench bypass',()=>{
 for(const r of [{kind:'II',key:'Aurora-0'},{kind:'II',key:'r'},{kind:'III',key:'g'},
  {kind:'NEW',key:'A',replace:'d'},{...reward,hp:99}])assert.throws(()=>stop.start(team,r))
 for(const t of [['aegis','chronos','ember'],['aegis','aegis','ember'],['aegis','nox','ember']])
  assert.throws(()=>stop.rewards(t))
})

test('B7.4a · preview and prior start cannot change HP, offers, selected order or future hands',()=>{
 const before=stop.start(team,reward),other=stop.start(team,reward)
 const plan=stop.preview(team,reward)
 assert.deepEqual(plan,before.plan)
 plan.rows[0].hp=0
 other.first.heroes.hand.pop()
 other.attempt.economy.wins.pop()
 const choices=stop.rewards(team)
 choices[0].key='other'
 assert.deepEqual(stop.start(team,reward),before)
 const next=stop.start(['aurora','aegis','ember'],{kind:'II',key:'d'})
 assert.deepEqual(next.announcement.target,[0,1])
 assert.equal(next.deck.find(c=>c.key==='d').tier,'II')
})

test('B7.4a · only a confirmed fourth win can open Query Architect',()=>{
 for(const patch of [{rules:'other'},{board:{}},{ticket:{}},{hp:[]},{reward:undefined},
  {dashboard:dashboardLog()},{dashboard:finish(dashboardLog(),'loss')},
  {dashboard:finish(dashboardLog(),'draw')},{dashboard:settleDashboard(dashboard)}])
  assert.throws(()=>startQuery({...record,...patch}))
})
