import test from 'node:test'
import assert from 'node:assert/strict'
import {teams,choices,fresh,ids,opening} from './architect-opening.mjs'
import {support,passive,finish,match} from './architect-last.mjs'
import {recipes} from './synergy.mjs'
const start=()=>fresh(teams[0],1)
test('120 trios with 105 distinct selections and four scene roles',()=>{
 assert.equal(teams.length,120)
 assert.equal(new Set(teams.map(t=>t.join())).size,120)
 for(const team of teams){
  const options=choices(team)
  assert.equal(new Set(options.map(t=>t.join())).size,105)
  for(const selection of options){
   assert.equal(new Set([...team,...selection]).size,6)
   assert.equal(ids.filter(id=>!team.includes(id)&&!selection.includes(id)).length,4)
  }
 }
})
test('all support cards, one use per turn, no extra fighters or energy-free play',()=>{
 for(const id of ids){
  const s=start(),h=s.heroes,f={cards:[id,'other'],parts:[{type:'hit',amount:11}]}
  h.team[0].hp-=15
  h.ward=id==='nox'?12:0
  support(s,id,f)
  assert.equal(h.team.length,3)
  assert.equal(f.cards.length,1)
  assert.equal(h.energy,id==='chronos'?7:4)
  assert.throws(()=>support(s,'other',f),/Illegal/)
  f.used=false;assert.throws(()=>support(s,id,f))
  if(id==='aegis')assert.ok(h.team.every(x=>x.shield===12))
  if(id==='ember')assert.deepEqual([h.boss,...h.fire],[176,4,4])
  if(id==='aurora')assert.ok(f.save)
  if(id==='oracle')assert.equal(new Set(h.hand).size,7)
  if(id==='elixir')assert.equal(h.team[0].hp,h.team[0].max-5)
  if(id==='volt')assert.equal(f.discount,2)
  if(id==='hex')assert.ok(f.hex)
  if(id==='nox')assert.deepEqual([h.boss,h.ward],[174,12])
  if(id==='nexus')assert.equal(h.boss,181)
 }
 const s=start();s.heroes.energy=0
 assert.throws(()=>support(s,'chronos',{cards:['chronos']}))
})
test('start passives respect caps and do not revive the fallen',()=>{
 const s=start(),h=s.heroes
 h.team[0].hp=0;h.team[1].hp-=2
 for(const name of ['chronos','aegis','elixir','oracle'])passive(s,{passive:name},2)
 assert.deepEqual([h.energy,h.hand.length,h.team[0].hp,h.team[0].shield,h.team[1].hp,h.team[1].shield],[6,6,0,0,h.team[1].max,2])
})
const frame=()=>({pairs:new Set(),order:[],real:[],paid:0,interrupts:0})
test('two different pairs interrupt once, first pair passive activates once',()=>{
 for(const name of ['volt','nexus']){
  const h=start().heroes,f={...frame(),passive:name}
  for(const k of ['r','d'])match(h,f,k,true)
  assert.equal(f.interrupts,0)
  for(const k of ['h','u'])match(h,f,k,true)
  assert.equal(f.interrupts,1)
  assert.equal(h.boss,182)
  assert.equal(h.energy,name==='volt'?8:7)
  assert.equal(h.team[1].shield,name==='nexus'?3:0)
 }
})
test('each real secret interrupts, support cannot count as a third hero',()=>{
 for(const r of recipes.slice(45)){
  const s=start(),f=frame()
  for(const k of r.keys)match(s.heroes,f,k,true)
  assert.ok(f.secret)
  assert.equal(f.interrupts,1)
  const g=frame()
  for(const k of r.keys)match(s.heroes,g,k,false)
  assert.ok(!g.secret)
 }
})
test('same damaged team and deck reused without mutation',()=>{
 const x=opening(teams[0],1)
 assert.ok(x.door&&x.s&&x.s.heroes.boss<=48)
 const copy=structuredClone(x.s)
 for(const hp of [192,216,240]){
  const r=finish(x.s,hp,choices(teams[0])[0])
  assert.deepEqual(r,finish(x.s,hp,choices(teams[0])[0]))
  assert.ok(r.used<=2&&r.turn>=r.used)
  assert.deepEqual(copy,x.s)
 }
})
