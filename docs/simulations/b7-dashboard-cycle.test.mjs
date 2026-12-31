import test from 'node:test'
import assert from 'node:assert/strict'
import {winInbox} from './b7-inbox-fixture.mjs'
import {rules as kitchenRules} from './b7-kitchen.mjs'
import {rules as entryRules} from './b7-dashboard-entry.mjs'
import {cycleRules,rules,dashboardIntent,stepDashboardCycle,replayDashboard} from './b7-dashboard.mjs'

const kitchen={rules:kitchenRules,inbox:winInbox(),team:['aegis','chronos','ember'],choice:{kind:'heal'}}
const entry={rules:entryRules,kitchen}
const end=['end']
const log=moves=>({rules:cycleRules,entry,moves})
const play=moves=>replayDashboard(log(moves))
const hp=s=>s.heroes.team.map(h=>h.hp)
const reload=x=>JSON.parse(JSON.stringify(x))

test('B7.3c · same deal, one or two crystals destroyed, three materially different responses',()=>{
 for(const [moves,powers,life,repair] of [
  [[['a','filter'],end,end,end],[14,10,14],[10,22,18],'filter'],
  [[['a','dax'],end,end,end],[20,7,14],[21,11,21],'dax'],
  [[['a','filter'],end,['u','dax'],end,end],[14,7,14],[13,25,21],null]
 ]){
  const {final,steps}=play(moves)
  const replies=steps.filter(x=>x.result)
  assert.deepEqual(replies.map(r=>r.result.strike.force),powers)
  const last=replies[2].result
  assert.deepEqual(last.restored,repair?{target:repair,amount:8}:null)
  assert.equal(last.interrupted,!repair)
  assert.deepEqual([hp(final),final.heroes.ward,final.heroes.energy,final.heroes.turn],[life,repair?4:0,repair?3:4,4])
  assert.deepEqual(final.heroes.hand,['v','g','u','d','h'])
  assert.deepEqual(dashboardIntent(final).playerTargets,repair?['boss','filter','dax']:['boss'])
 }
})

test('B7.3c · one partial repair on tied HP, existing ward is replaced, not stacked',()=>{
 const {steps,final}=play([['d','dax'],end,end,['d','filter'],end])
 assert.deepEqual(steps.at(-1).result.restored,{target:'filter',amount:4})
 assert.deepEqual(final.opening.crystals,{filter:8,dax:4})
 assert.deepEqual([final.heroes.ward,final.heroes.energy],[4,3])
})

test('B7.3c · loan and refresh each cost one, an unused refresh never repairs full crystals',()=>{
 const {steps,final}=play([end,end,['r'],end])
 const reply=steps.at(-1).result
 assert.deepEqual([reply.restored,reply.interrupted,reply.next.energyPenalty],[null,false,1])
 assert.deepEqual([final.heroes.energy,final.loan,final.heroes.charge],[2,0,1])
})

test('B7.3c · fire bypasses ward once per turn, shields reset and weakened intent expires',()=>{
 const {steps,final}=play([['h'],['w'],end,['g'],end])
 assert.deepEqual(steps.filter(s=>s.result).map(({result:r})=>[r.tick,r.strike.force]),[[5,17],[5,10]])
 assert.deepEqual(steps.at(-1).result.blocked,[6,6,6])
 assert.deepEqual([final.heroes.boss,final.heroes.ward,final.heroes.fire],[140,4,[]])
 assert.deepEqual(hp(final),[27,28,24])
})

test('B7.3c · cycle boundary, card-only version and every resume offset',()=>{
 const moves=[['a','filter'],end,['u','dax'],end,['r'],end]
 const {initial,steps,final}=play(moves)
 for(let n=0;n<=moves.length;n++){
  const restored=replayDashboard(reload(log(moves.slice(0,n)))).final
  assert.deepEqual(restored,n?steps[n-1].state:initial)
  assert.deepEqual(moves.slice(n).reduce((s,m)=>stepDashboardCycle(s,m).state,restored),final)
 }
 assert.throws(()=>replayDashboard({...log(moves),rules}))
 for(const move of [end,['v',1]])assert.throws(()=>play([...moves,move]),/cyklus/)
 assert.throws(()=>play([['end','boss']]))
 assert.throws(()=>play([['a','dax'],end,['u','dax']]),/cieľ/)
})
