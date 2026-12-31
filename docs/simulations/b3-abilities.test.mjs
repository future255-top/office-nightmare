import assert from 'node:assert/strict'
import {test} from 'node:test'
import {abilities,begin,canUseUltimate,cardCost,resolveCard,ultimate,endTurn} from './b3-abilities.mjs'

const hero=(s,id)=>s.team.find(h=>h.id===id)
const ready=(ids,options={})=>begin(ids,{charge:6,...options})
const hit=amount=>({type:'hit',amount})
const heal=(target,amount)=>({type:'heal',target,amount})
const shield=(target,amount)=>({type:'shield',target,amount})

for(const id of Object.keys(abilities)){
 test('B3.1 '+id+' can use one solo ultimate, with a free preview and no teammate dependency',()=>{
  const pile=id==='oracle'?['Oracle-1','Oracle-2']:[]
  const s=ready([id],{pile,energy:2})
  const original=structuredClone(s)
  assert(canUseUltimate(s,id))
  const preview=ultimate(s,id)
  assert.deepEqual(s,original)
  const result=ultimate(s,id)
  assert.deepEqual(result,preview)
  assert.equal(result.charge,0)
  assert.equal(result.energy,0)
  assert.equal(result.usedBy,id)
  const ally=id==='aegis'?'chronos':'aegis'
  const withAlly=ready([id,ally],{pile})
  const lost=endTurn(withAlly,{[ally]:100},{pile})
  assert.equal(lost.charge,6)
  assert(!canUseUltimate(lost,ally))
  assert.throws(()=>ultimate(lost,ally),/Ulti/)
  const after=ultimate(lost,id)
  assert.equal(hero(after,ally).hp,0)
  assert.equal(hero(after,ally).shield,0)
  assert.equal(after.boss,result.boss)
  assert.equal(hero(after,id).shield,hero(result,id).shield)
 })
}

test('B3.1 actual spending charges the whole team, with carry, no overshoot or second ultimate',()=>{
 const s=begin(['chronos','aegis'],{hand:['a','v'],charge:5,energy:2})
 assert(!canUseUltimate(s,'aegis'))
 const charged=resolveCard(s,'a',[hit(8)])
 assert.equal(charged.charge,6)
 assert(!canUseUltimate(charged,'chronos'))
 const next=endTurn(charged,{}, {hand:['a','v']})
 assert(canUseUltimate(next,'aegis'))
 const spent=ultimate(next,'aegis')
 assert.equal(spent.energy,2)
 const played=resolveCard(spent,'a',[hit(8)])
 assert.equal(played.charge,0)
 assert(!canUseUltimate(played,'chronos'))
 assert(!canUseUltimate(endTurn(played),'aegis'))
 assert.throws(()=>ultimate(played,'chronos'),/Ulti/)
})

test('B3.1 Chronos gets at most one bonus per other hero, reset at the turn boundary',()=>{
 let s=ready(['aegis','chronos'],{hand:['v','d']})
 s=resolveCard(s,'v',[shield('aegis',8)])
 s=resolveCard(s,'d',[hit(7)])
 assert.equal(s.boss-ultimate(s,'chronos').boss,18)
 assert.equal(s.boss-ultimate(endTurn(s),'chronos').boss,14)
})

test('B3.1 Aegis counts complete nonzero blocks only, floors reflection, even on a final knockout',()=>{
 const s=ultimate(ready(['aegis','chronos']),'aegis')
 const next=endTurn(s,{aegis:5,chronos:13})
 assert.equal(next.boss,74)
 assert.equal(hero(next,'aegis').shield,1)
 assert.equal(hero(endTurn(s,{aegis:0,chronos:9}),'aegis').shield,0)
 const draw=endTurn(ultimate(ready(['aegis'],{hp:{aegis:1},boss:4}),'aegis'),{aegis:10})
 assert.equal(draw.boss,0)
 assert.equal(draw.team[0].hp,0)
 assert(!canUseUltimate(draw,'aegis'))
})

test('B3.1 Ember preserves earlier fire, boosts only the first dose, and a lethal tick cancels the attack',()=>{
 const s=ultimate(ready(['ember'],{fire:[1,2,3]}),'ember')
 assert.deepEqual(s.fire,[1,2,3,4])
 const next=endTurn(s)
 assert.equal(next.boss,66)
 assert.equal(endTurn(next).boss,63)
 const finish=endTurn(begin(['ember'],{boss:5,ward:6,fire:[4]}),{ember:100})
 assert.equal(finish.boss,0)
 assert.equal(finish.ward,6)
 assert.equal(finish.team[0].hp,28)
 const combo=begin(['ember','chronos'],{fire:[4,4],hand:['u']})
 const burst=resolveCard(combo,'u',[hit(10),{type:'burn',amount:1}])
 assert.equal(endTurn(burst).boss,61)
})

test('B3.1 Elixir selects the first actual heal by team order, never transfers it or revives a fallen patient',()=>{
 const s=ready(['elixir','ember','aegis'],{hp:{ember:5,aegis:10},hand:['t']})
 const after=resolveCard(s,'t',[heal('aegis',5),heal('ember',2),heal('elixir',2)])
 assert.equal(after.round.heal,'ember')
 const rescue=ultimate(after,'elixir')
 assert.equal(hero(rescue,'elixir').shield,5)
 assert.equal(rescue.round.heal,'ember')
 const next=endTurn(rescue,{ember:99})
 assert.equal(hero(next,'ember').hp,0)
 assert.equal(hero(next,'aegis').hp,23)
 const survives=endTurn(after,{elixir:99})
 assert.equal(hero(survives,'ember').hp,8)
 assert.equal(hero(survives,'elixir').hp,0)
})

test('B3.1 Oracle discounts only the first actual extra draw and grants her shield once',()=>{
 const s=ready(['oracle','chronos'],{hand:['Oracle-0'],pile:['a','Oracle-1','Oracle-2']})
 const extra=resolveCard(s,'Oracle-0',[{type:'draw',amount:1}])
 const after=ultimate(extra,'oracle')
 assert.equal(hero(after,'oracle').shield,2)
 assert.equal(cardCost(after,'a'),1)
 assert.equal(cardCost(after,'Oracle-1'),0)
 assert.equal(cardCost(after,'Oracle-2'),2)
 const next=endTurn(after,{}, {hand:['Oracle-1']})
 assert.equal(cardCost(next,'Oracle-1'),1)
 assert.equal(hero(next,'oracle').shield,0)
 const free=ultimate(ready(['oracle','chronos'],{energy:2,pile:['a']}),'oracle')
 assert.equal(resolveCard(free,'a',[hit(8)]).boss,72)
})

test('B3.1 Oracle cannot waste team charge with a full hand or empty pile',()=>{
 const hand=['a','r','u','Oracle-0','Oracle-1','Oracle-2','v']
 const ids=['oracle','chronos','aegis']
 const full=ready(ids,{hand,pile:['g']})
 assert(!canUseUltimate(full,'oracle'))
 assert.throws(()=>ultimate(full,'oracle'),/Ulti/)
 assert.equal(full.charge,6)
 assert(!canUseUltimate(ready(ids),'oracle'))
 const one=ultimate(ready(ids,{hand:hand.slice(0,6),pile:['v','g']}),'oracle')
 assert.equal(one.hand.length,7)
 assert.deepEqual(one.pile,['g'])
})

test('B3.1 Hex pierces ward on the first curse only and copies half of the previous direct hit rounded down',()=>{
 const s=ready(['hex','volt'],{hand:['Hex-0','Volt-0'],ward:6})
 const curse={type:'curse',amount:2}
 const cursed=resolveCard(s,'Hex-0',[hit(4),curse,curse])
 assert.equal(cursed.ward,2)
 assert.equal(cursed.boss,79)
 const charged=resolveCard(cursed,'Volt-0',[hit(7)])
 assert.equal(charged.boss,74)
 assert.equal(ultimate(charged,'hex').boss,61)
 assert.equal(ultimate(endTurn(charged),'hex').boss,61)
 assert.equal(ultimate(endTurn(endTurn(charged)),'hex').boss,64)
 assert.equal(ultimate(ready(['hex']),'hex').boss,70)
})

test('B3.1 Aurora waits for turn three, skips the fallen and chooses the largest HP deficit',()=>{
 const s=ready(['aurora','aegis','ember'],{hp:{aurora:21,aegis:29,ember:3}})
 const first=ultimate(s,'aurora')
 assert.deepEqual(first.team.map(h=>h.hp),[26,34,8])
 const second=endTurn(first,{ember:99})
 assert.equal(second.energy,5)
 const third=endTurn(second)
 assert.equal(third.energy,4)
 assert.deepEqual(third.team.map(h=>h.hp),[26,36,0])
 assert.deepEqual(endTurn(third).team.map(h=>h.hp),[26,36,0])
 const solo=begin(['aurora'],{hp:{aurora:31}})
 assert.equal(endTurn(endTurn(solo)).team[0].hp,33)
})

test('B3.1 Volt counts cards, not hits. Only breaking an existing shield on hit one doubles hit three',()=>{
 const s=begin(['volt'],{hand:['Volt-0','Volt-1','Volt-3']})
 const one=resolveCard(s,'Volt-1',[hit(4),hit(4),hit(4)])
 assert.equal(one.boss,68)
 const two=resolveCard(one,'Volt-0',[hit(7)])
 assert.equal(two.boss,58)
 assert.equal(resolveCard(two,'Volt-3',[hit(4)]).boss,54)
 for(const [ward,lost] of [[0,18],[1,23],[6,18],[7,11],[18,0]]){
  assert.equal(ultimate(ready(['volt'],{ward}),'volt').boss,80-lost)
 }
})

test('B3.1 Nexus retargets a fresh confirmation and grants one self shield per turn, never for herself',()=>{
 const s=ready(['nexus','aegis','ember'],{hp:{nexus:24,aegis:14,ember:6},hand:['Nexus-0']})
 const before=ultimate(s,'nexus')
 assert.equal(hero(before,'ember').hp,12)
 assert.equal(hero(before,'nexus').shield,8)
 const lost=endTurn(s,{ember:10},{hand:['Nexus-0']})
 assert.throws(()=>resolveCard(lost,'Nexus-0',[shield('ember',6)]),/cieľ/)
 assert.equal(lost.energy,4)
 assert.equal(lost.charge,6)
 const shielded=resolveCard(lost,'Nexus-0',[shield('aegis',6)])
 const after=ultimate(shielded,'nexus')
 assert.deepEqual(after.team.map(h=>h.hp),[24,20,0])
 assert.deepEqual(after.team.map(h=>h.shield),[8,12,0])
 const solo=ultimate(ready(['nexus'],{hp:{nexus:20}}),'nexus')
 assert.deepEqual([solo.team[0].hp,solo.team[0].shield],[26,6])
})

test('B3.1 Nox checks ward before each hit and the exact pre-ultimate half-health boundary',()=>{
 for(const [boss,ward,lost] of [[40,0,17],[39,0,22],[40,4,15],[39,4,20]]){
  const next=ultimate(ready(['nox'],{boss,ward}),'nox')
  assert.equal(boss-next.boss,lost)
  assert.equal(next.ward,ward)
 }
 const daggers=ready(['nox'],{ward:6,hand:['Nox-1']})
 const struck=resolveCard(daggers,'Nox-1',[hit(6),{...hit(6),pierce:true}])
 assert.equal(struck.boss,72)
 assert.equal(ultimate(struck,'nox').boss,57)
 assert.equal(ultimate(endTurn(struck),'nox').boss,55)
})

test('B3.1 malformed state, duplicate heroes, inaccessible cards and invalid effects fail atomically',()=>{
 assert.throws(()=>begin(['nox','nox']))
 assert.throws(()=>begin(['ember'],{hand:['a']}))
 assert.throws(()=>begin(['aegis'],{charge:7}))
 assert.throws(()=>begin(['chronos'],{hp:{chronos:48}}))
 const s=ready(['chronos'],{hand:['a']})
 const keep=structuredClone(s)
 assert.throws(()=>resolveCard(s,'a',[hit(8),hit(-1)]))
 assert.throws(()=>resolveCard(s,'a',[{type:'unknown',amount:10}]))
 assert.throws(()=>endTurn(s,{aegis:1}))
 assert.throws(()=>ultimate(s,'aegis'))
 assert.deepEqual(s,keep)
})
