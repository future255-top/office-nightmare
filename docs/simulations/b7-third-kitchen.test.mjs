import test from 'node:test'
import assert from 'node:assert/strict'
import {deckFor,prepareTeam} from './b5/rewards.mjs'
import {byId as heroes} from './b1-heroes.mjs'
import {hallucinationLog,append,finish} from './b7-hallucination-log.mjs'
import {settleHallucination} from './b7-hallucination-retry.mjs'
import {rules,prepareThirdKitchen as prepare,replayThirdKitchen as replay} from './b7-third-kitchen.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const start=hallucinationLog(),hallucination=finish(start,'win'),prior=settleHallucination(hallucination).economy
const team=['aegis','nox','hex']
const heal={kind:'heal'}
const improve={kind:'II',cardId:'aegis-sklad'}
const record={rules,hallucination,team,choice:improve}

test('B7.8g · rest treats all ten heroes and permits both fallen allies without changing cards',()=>{
 const stop=prepare(hallucination)
 assert.equal(stop.teams.length,120)
 const party=['chronos','nexus','aegis']
 assert.deepEqual(stop.choices(party),[heal])
 const paid=replay(reload({...record,team:party,choice:heal}))
 assert.deepEqual(stop.preview(party,heal),paid.plan)
 assert.deepEqual(paid.plan.rows.map(h=>[h.id,h.before,h.hp]),[
  ['chronos',16,32],['nexus',16,32],['aegis',28,48]])
 assert.deepEqual(paid.plan.rest,[])
 assert.equal(Object.keys(paid.economy.health).length,10)
 for(const [id,h] of Object.entries(paid.economy.health))
  assert.deepEqual(h,{hp:heroes.get(id).maxHp,wound:false,down:false})
 for(const trio of stop.teams)assert.deepEqual(deckFor(paid.economy,trio),deckFor(prior,trio))
})

test('B7.8g · improvement preserves both previous kitchens, still benches casualties and locks stop nine',()=>{
 const stop=prepare(hallucination)
 assert.deepEqual(stop.choices(team),[heal,improve])
 const {economy:e,plan}=replay(record)
 assert.deepEqual(plan,stop.preview(team,improve))
 assert.deepEqual(plan.rest,['chronos','nexus'])
 assert.deepEqual(e.health,prior.health)
 assert.deepEqual(e.claims,prior.claims)
 assert.deepEqual(e.wins.slice(0,8),prior.wins.slice(0,8))
 assert.deepEqual(e.wins[8].kitchen,{team,choice:improve})
 assert.deepEqual(deckFor(e,team),deckFor(prior,team).map(c=>c.id===improve.cardId?{...c,tier:'II'}:c))
 const again=prepareTeam(e,{campaignNo:1,boss:9,team,type:'confirm',kitchen:heal})
 assert.deepEqual([again.reason,again.state],['team-locked',e])
})

test('B7.8g · a reserve, absent hero, fallen ally or previous upgrade cannot receive II',()=>{
 const stop=prepare(hallucination)
 assert.deepEqual(stop.choices(['nexus','volt','chronos']),[heal])
 assert.throws(()=>stop.confirm(['chronos','nexus','aegis'],improve))
 for(const cardId of ['nexus-spojenie','volt-vyboj','aegis-duplicity','elixir-obnova','missing'])
  assert.throws(()=>stop.confirm(team,{kind:'II',cardId}))
 for(const ids of [['aegis','unknown','volt'],['aegis','aegis','volt'],team.slice(0,2)])
  assert.throws(()=>stop.choices(ids))
})

test('B7.8g · preview and alternative confirmations do not modify the source or reorder the party',()=>{
 const before=reload(hallucination),stop=prepare(hallucination),party=[...team].reverse()
 stop.teams.length=0
 stop.choices(team)[1].cardId='missing'
 stop.preview(team,heal).healed.aegis.hp=0
 const alt=stop.confirm(team,improve)
 alt.route.shift()
 alt.economy.health.aegis.hp=0
 assert.deepEqual(stop.confirm(party,improve).plan.rows.map(h=>h.id),party)
 assert.deepEqual(stop.confirm(team,improve),replay(record))
 assert.deepEqual(hallucination,before)
})

test('B7.8g · no kitchen after a draw or a loss, no prior kitchen, mixed or forged decision',()=>{
 const lost=finish(start,'loss')
 for(const log of [start,lost,append(lost,'menu'),append(lost,'retry'),finish(start,'draw')])
  assert.throws(()=>prepare(log))
 for(const patch of [{rules:'B7.2g/first-kitchen/model/1'},{economy:prior},{orders:[]},{points:1},
  {choice:null},{choice:[heal,improve]},{choice:{...heal,cardId:improve.cardId}},{choice:{...improve,kind:'III'}}])
  assert.throws(()=>replay(reload({...record,...patch})))
})
