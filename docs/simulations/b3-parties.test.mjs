import assert from 'node:assert/strict'
import {test} from 'node:test'
import {heroes} from './b1-heroes.mjs'
import {firstRoutes,routeFor,unlockedFor,validParties} from './b1-routes.mjs'
import {cardsForHero} from './b2-cards.mjs'
import {abilities,begin,canUseUltimate,endTurn,ultimate} from './b3-abilities.mjs'
import {pairs,trios,partyOptions} from './b3-parties.mjs'
import {parties} from './k15-rules.mjs'
import {roster,victory} from './k29-injury.mjs'
import {lineups,names} from '../../v2/live/combat.mjs'

const key=ids=>[...ids].sort().join('/')
const referenced=ids=>ids.flatMap(id=>cardsForHero(id).filter(c=>c.kind==='base').map(c=>c.key))
const orders=ids=>ids.length===1?[ids]:ids.flatMap(id=>
 orders(ids.filter(other=>other!==id)).map(tail=>[id,...tail]))
const optionsFor=(route,n,opts)=>partyOptions(route,n,opts).map(c=>key(c.members)).sort()

test('B3.2 exactly 45 pairs and 120 trios with complete decks and equal coverage',()=>{
 for(const [groups,size,count,perHero] of [[pairs,2,45,9],[trios,3,120,36]]){
  assert.equal(groups.length,count)
  assert.equal(new Set(groups.map(key)).size,count)
  for(const h of heroes)assert.equal(groups.filter(g=>g.includes(h.id)).length,perHero)
  for(const ids of groups){
   assert.equal(new Set(ids).size,size)
   assert.equal(new Set(referenced(ids)).size,3*size)
   assert(ids.every(id=>abilities[id]?.passive&&abilities[id]?.title))
   assert(Object.isFrozen(ids))
  }
 }
 for(const pair of pairs)assert.equal(trios.filter(t=>pair.every(id=>t.includes(id))).length,8)
})

function checkCast(s,id){
 assert(canUseUltimate(s,id))
 const after=ultimate(s,id)
 assert.equal(after.energy,s.energy-2)
 assert.equal(after.charge,0)
 assert.equal(after.usedBy,id)
 assert(after.boss>=0&&after.boss<=s.boss)
 // Every survivor in these trials is injured. Verify cross-hero triggers
 // with the actual team order, both before and after each possible fall.
 const alive=s.team.filter(h=>h.hp>0)
 const firstHealed=id==='nexus'?alive.reduce((a,b)=>a.hp<=b.hp?a:b):
  ['elixir','aurora'].includes(id)?alive[0]:null
 const hasHealer=alive.some(h=>h.id==='elixir')
 assert.equal(after.round.heal,hasHealer&&firstHealed?firstHealed.id:null)
 if(id==='nexus')assert.equal(after.team.find(h=>h.id===id).shield,alive.length>1?8:6)
 if(id==='oracle')assert.equal(after.hand.length,2)
 assert.deepEqual(after.team.map(h=>h.id),s.team.map(h=>h.id))
 for(const [i,h] of after.team.entries()){
  assert(h.hp>=s.team[i].hp&&h.hp<=h.max&&h.shield>=0)
  if(!s.team[i].hp)assert.deepEqual([h.hp,h.shield],[0,0])
  assert(!canUseUltimate(after,h.id))
 }
 return after
}

test('B3.2 exercise every caster in all 810 orders before and after each possible single casualty',()=>{
 let full=0,afterFall=0,ordersChecked=0
 for(const ids of [...pairs,...trios])for(const team of orders(ids)){
  const hp=Object.fromEntries(team.map((id,i)=>[id,10+i]))
  const s=begin(team,{hp,charge:6,ward:6,fire:[4],pile:referenced(team)})
  const copy=structuredClone(s)
  ordersChecked++
  for(const actor of team){
   const cast=checkCast(s,actor)
   assert.equal(cast.team.some(h=>h.hp===0),false)
   full++
   const survivors=team.filter(id=>id!==actor)
   const reduced=endTurn(s,{[actor]:50},{pile:referenced(survivors)})
   assert(!canUseUltimate(reduced,actor))
   assert.throws(()=>ultimate(reduced,actor))
   for(const living of survivors){
    checkCast(reduced,living)
    afterFall++
   }
  }
  assert.deepEqual(s,copy)
 }
 assert.deepEqual([ordersChecked,full,afterFall],[810,2340,4500])
})

test('B3.2 all seven routes use only the unlocked prefix, including the first and last rescue',()=>{
 for(const route of firstRoutes)for(let n=0;n<=7;n++){
  const expected=validParties(route,n).map(group=>key(group.map(h=>h.id))).sort()
  const choices=optionsFor(route,n)
  assert.deepEqual(choices,expected)
  assert.equal(choices.length,[1,4,10,20,35,56,84,120][n])
  assert.equal(new Set(choices).size,choices.length)
 }
})

test('B3.2 v21 offers only the opening trio and accessible Keeper teams, never a third fight',()=>{
 for(const route of firstRoutes){
  const first=optionsFor(route,0,{mode:'v21'})
  assert.deepEqual(first,['aegis/chronos/ember'])
  assert.equal(optionsFor(route,1,{mode:'v21'}).length,route[0]==='elixir'?4:1)
  assert.equal(optionsFor(route,1).length,4)
  assert.deepEqual(partyOptions(route,2,{mode:'v21'}),[])
 }
})

test('B3.2 compare 49 v21 rescue and casualty scenarios directly with campaign lineup selection',()=>{
 let checked=0
 for(const route of firstRoutes)for(let alive=1;alive<8;alive++){
  const unlocked=route[0]==='elixir'
  const before=[0,1,2].map(i=>alive&(1<<i)?9+i:0)
  const recovered=victory(1,roster(),[0,1,2],before,unlocked?[34]:[])
  const health=Object.fromEntries(recovered.pool.map((h,i)=>[
   names[i].toLowerCase(),{...h,down:recovered.down.includes(i)}
  ]))
  const copy=structuredClone(health)
  const actual=lineups({before,unlocked}).map(team=>key(parties[team].map(i=>names[i].toLowerCase()))).sort()
  const model=partyOptions(route,1,{mode:'v21',health})
  assert.deepEqual(model.map(c=>key(c.members)).sort(),actual)
  const needed=Math.max(0,recovered.down.length-Number(unlocked))
  for(const option of model){
   assert.equal(option.emergency.length,needed)
   assert(option.emergency.every(id=>health[id].down))
  }
  assert.deepEqual(health,copy)
  checked++
 }
 assert.equal(checked,49)
})

const route=routeFor('nox')
const healthy=n=>Object.fromEntries(unlockedFor(route,n).map(h=>[h.id,{hp:h.maxHp}]))

test('B3.2 old wound caps HP, recent knockout rests, 0 HP never enters a party',()=>{
 const health=healthy(2)
 health.chronos={hp:24,wound:true}
 health.ember={hp:14,wound:true,down:true}
 health.nox={hp:0}
 const choices=partyOptions(route,2,{health})
 assert.equal(choices.length,1)
 assert.equal(key(choices[0].members),'aegis/chronos/elixir')
 assert.deepEqual(choices[0].emergency,[])
 health.elixir.hp=0
 const [forced]=partyOptions(route,2,{health})
 assert.equal(key(forced.members),'aegis/chronos/ember')
 assert.deepEqual(forced.emergency,['ember'])
 health.aegis.hp=0
 assert.deepEqual(partyOptions(route,2,{health}),[])
})

test('B3.2 controls confirmed health, identity and roster integrity even at full unlock',()=>{
 const health=healthy(7)
 const all=partyOptions(route,7,{health})
 assert.equal(all.length,120)
 assert(Object.isFrozen(all)&&Object.isFrozen(all[0])&&Object.isFrozen(all[0].emergency))
 assert.throws(()=>partyOptions(route,7,{mode:'other'}))
 const down={hp:1,wound:true,down:true}
 assert.throws(()=>partyOptions(route,7,{health:{...health,aegis:down,ember:down,chronos:down}}),/najviac dvaja/)
 for(const bad of [{hp:-1},{hp:1.5},{hp:25,wound:true},{hp:12,down:true},{hp:0,wound:true,down:true},undefined]){
  assert.throws(()=>partyOptions(route,7,{health:{...health,chronos:bad}}))
 }
})
