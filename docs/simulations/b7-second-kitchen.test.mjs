import test from 'node:test'
import assert from 'node:assert/strict'
import {deckFor,prepareTeam} from './b5/rewards.mjs'
import {byId as heroes} from './b1-heroes.mjs'
import {sasLog,append,finish} from './b7-sas-log.mjs'
import {settleSas} from './b7-sas-retry.mjs'
import {rules,prepareSecondKitchen as prepare,replaySecondKitchen as replay} from './b7-second-kitchen.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const start=sasLog(),sas=finish(start,'win'),prior=settleSas(sas).economy
const team=['aegis','nexus','volt']
const heal={kind:'heal'}
const improve={kind:'II',cardId:'aegis-validacia'}
const record={rules,sas,team,choice:improve}

test('B7.5g · rest treats all nine heroes and permits both fallen allies without changing cards',()=>{
 const stop=prepare(sas)
 assert.equal(stop.teams.length,84)
 const party=['oracle','elixir','aegis']
 assert.deepEqual(stop.choices(party),[heal])
 const paid=replay(reload({...record,team:party,choice:heal}))
 assert.deepEqual(stop.preview(party,heal),paid.plan)
 assert.deepEqual(paid.plan.rows.map(h=>[h.id,h.before,h.hp]),[
  ['oracle',15,30],['elixir',17,34],['aegis',25,48]])
 assert.deepEqual(paid.plan.rest,[])
 assert.equal(Object.keys(paid.economy.health).length,9)
 for(const [id,h] of Object.entries(paid.economy.health))
  assert.deepEqual(h,{hp:heroes.get(id).maxHp,wound:false,down:false})
 for(const trio of stop.teams)assert.deepEqual(deckFor(paid.economy,trio),deckFor(prior,trio))
})

test('B7.5g · improvement preserves the first kitchen, still benches casualties and locks stop six',()=>{
 const stop=prepare(sas)
 assert.deepEqual(stop.choices(team),[heal,improve])
 const {economy:e,plan}=replay(record)
 assert.deepEqual(plan,stop.preview(team,improve))
 assert.deepEqual(plan.rest,['elixir','oracle'])
 assert.deepEqual(e.health,prior.health)
 assert.deepEqual(e.claims,prior.claims)
 assert.deepEqual(e.wins.slice(0,5),prior.wins.slice(0,5))
 assert.deepEqual(e.wins[5].kitchen,{team,choice:improve})
 assert.deepEqual(deckFor(e,team),deckFor(prior,team).map(c=>c.id===improve.cardId?{...c,tier:'II'}:c))
 const again=prepareTeam(e,{campaignNo:1,boss:6,team,type:'confirm',kitchen:heal})
 assert.deepEqual([again.reason,again.state],['team-locked',e])
})

test('B7.5g · a new rescue, absent hero, fallen ally or previous upgrade cannot receive II',()=>{
 const stop=prepare(sas)
 assert.deepEqual(stop.choices(['nexus','volt','chronos']),[heal])
 assert.throws(()=>stop.confirm(['oracle','elixir','aegis'],improve))
 for(const cardId of ['nexus-spojenie','volt-vyboj','aegis-duplicity','elixir-obnova','missing'])
  assert.throws(()=>stop.confirm(team,{kind:'II',cardId}))
 for(const ids of [['aegis','nox','volt'],['aegis','aegis','volt'],team.slice(0,2)])
  assert.throws(()=>stop.choices(ids))
})

test('B7.5g · preview and alternative confirmations do not modify the source or reorder the party',()=>{
 const before=reload(sas),stop=prepare(sas),party=[...team].reverse()
 stop.teams.length=0
 stop.choices(team)[1].cardId='missing'
 stop.preview(team,heal).healed.aegis.hp=0
 const alt=stop.confirm(team,improve)
 alt.route.shift()
 alt.economy.health.aegis.hp=0
 assert.deepEqual(stop.confirm(party,improve).plan.rows.map(h=>h.id),party)
 assert.deepEqual(stop.confirm(team,improve),replay(record))
 assert.deepEqual(sas,before)
})

test('B7.5g · no kitchen after a draw or a loss, no prior kitchen, mixed or forged decision',()=>{
 const lost=finish(start,'loss')
 for(const log of [start,lost,append(lost,'menu'),append(lost,'retry'),finish(start,'draw')])
  assert.throws(()=>prepare(log))
 for(const patch of [{rules:'B7.2g/first-kitchen/model/1'},{economy:prior},{orders:[]},{points:1},
  {choice:null},{choice:[heal,improve]},{choice:{...heal,cardId:improve.cardId}},{choice:{...improve,kind:'III'}}])
  assert.throws(()=>replay(reload({...record,...patch})))
})
