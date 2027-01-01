import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {startHydra} from '../b7-hydra.mjs'
import {runFight,players} from '../b8/run.mjs'
import {base,carry,bonus,fight} from './energy.mjs'
test('seven price schedules and carry cap',()=>{
 const expected=[[4,4,4],[5,5,5],[4,4,4],[4,5,5],[4,5,5],[4,5,6],[4,5,5]]
 expected.forEach((values,v)=>{
  assert.deepEqual([3,4,7].map(b=>base(v,b)),values)
  assert.equal(carry(v,4),Number(v===4||v===6))
  assert.equal(carry(v,0),0)
 })
})
test('concrete combos require ordered cards and active effects, at most two',()=>{
 const h={fire:[4],team:[{hp:20,shield:3}],turn:2,curseUntil:2}
 for(const [keys,end,kind] of [[['h'],'u','fire'],[['v'],'p','shield'],[['Hex-0'],'Nox-0','curse'],[['l','#heal'],'Aurora-2','heal']]){
  for(const v of [2,3,4,5]){
   assert.equal(bonus(v,new Set(keys),end,h,1),kind)
   assert.equal(bonus(v,new Set(keys),end,h,2),null)
   assert.equal(bonus(v,new Set(),end,h,0),null)
  }
  for(const v of [0,1,6])assert.equal(bonus(v,new Set(keys),end,h,0),null)
 }
 assert.equal(bonus(2,new Set(['h']),'u',{fire:[]},0),null)
 assert.equal(bonus(2,new Set(['l']),'Aurora-2',h,0),null)
})
test('three distinct heroes, once, no bookkeeping markers',()=>{
 const seen=new Set(['l','#heal','t'])
 assert.equal(bonus(6,seen,'h',{},0),null)
 seen.add('h')
 assert.equal(bonus(6,seen,'a',{},0),'trio')
 assert.equal(bonus(6,seen,'a',{},1),null)
})
test('Hydra control matches original engine and initial state remains intact',()=>{
 for(const seed of [1,47])for(const style of ['average','beginner']){
  const ref=runFight(seed,players.find(x=>x.id===style))
  const initial=startHydra(seed),copy=structuredClone(initial)
  const {a,result}=fight(1,initial,style,String(seed),0)
  assert.equal(result.outcome,ref.outcome)
  assert.deepEqual(result.hp,ref.life)
  assert.equal(a.turns,ref.turns)
  assert.equal(result.steps,ref.record.moves.length)
  assert.deepEqual(initial,copy)
 }
})
test('matched study covers all ten bosses and accounting balances',()=>{
 const saved=JSON.parse(readFileSync(new URL('energy.json',import.meta.url)))
 for(const [v,groups] of Object.entries(saved.rows)){
  for(const [name,r] of Object.entries(groups)){
   const control=saved.rows.V0[name]
   assert.equal(r.n,control.n)
   assert.equal(r.wins,control.wins+r.gain-r.lost)
   assert.equal(r.turns,r.twoOrLess+r.threeFour+r.fivePlus)
   assert.equal(r.bonus,r.fire+r.shield+r.curse+r.heal+r.trio)
   assert(r.enabledCard+r.enabledUlt<=r.bonusTurns)
   assert(r.bonus<=r.turns*(v==='V6'?1:2))
   assert(r.carried<=r.left)
  }
 }
 assert.equal(Object.keys(saved.rows).length,7)
 for(const groups of Object.values(saved.rows))assert.equal(Object.keys(groups).filter(x=>x.startsWith('boss')).length,10)
})
