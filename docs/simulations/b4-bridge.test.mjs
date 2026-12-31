import test from 'node:test'
import assert from 'node:assert/strict'
import {begin,endTurn,resolveBossTurn,resolveCard,ultimate} from './b3-abilities.mjs'
import {trios} from './b3-parties.mjs'
import * as hydra from './b4/hydra.mjs'
import * as keeper from './b4/keeper.mjs'
import * as dashboard from './b4/dashboard.mjs'
import * as auditor from './b4/auditor.mjs'

const party=['aegis','chronos','ember']
const life=s=>s.team.map(h=>h.hp)
const shields=s=>s.team.map(h=>h.shield)
const announce=s=>({turn:s.turn,before:s.boss,life:life(s)})
const guard=s=>ultimate(s,'aegis')

test('One Hydra sweep uses one dose, three full blocks, one echo per block and one capped reflection',()=>{
 const ready=guard(begin(party,{charge:6,fire:[4,4]}))
 ready.turn=2
 const opening=announce(ready),before=structuredClone(ready)
 const {heroes,result,opening:next}=resolveBossTurn(ready,hydra,opening,{perBlock:4})
 assert.deepEqual(ready,before)
 assert.equal(result.strike.name,'Trojité hodnotenie')
 assert.deepEqual([result.tick,result.fullBlocks,result.echo,result.reflected],[5,3,12,8])
 assert.deepEqual([heroes.boss,heroes.turn,heroes.fire,life(heroes)],[55,3,[4],life(ready)])
 assert.deepEqual(shields(heroes),[1,0,0])
 assert.equal(next.before,55)
 const following=resolveBossTurn(heroes,hydra,next)
 assert.deepEqual([following.heroes.boss,following.heroes.fire,following.heroes.ward],[50,[],11])
 assert.throws(()=>resolveBossTurn(heroes,hydra,opening),/ťah/)
 for(const effect of [{tick:5},{reflectCap:8}])
  assert.throws(()=>resolveBossTurn(ready,hydra,opening,effect),/Dávku/)
})

test('Ember cannot trigger twice after a card detonation, or trigger while down',()=>{
 const ready=begin(party,{hand:['u'],fire:[4,4]})
 const cast=resolveCard(ready,'u',[{type:'burn',amount:1}])
 const {heroes,result}=resolveBossTurn(cast,hydra,announce(ready))
 assert.deepEqual([cast.boss,result.tick,heroes.boss,heroes.fire],[75,4,71,[]])
 const down=begin(party,{hp:{ember:0},fire:[4]})
 assert.equal(resolveBossTurn(down,hydra,announce(down)).result.tick,4)
})

test('Lethal fire cancels the attack before any block, reflection or next turn',()=>{
 const ready=guard(begin(party,{boss:5,ward:6,charge:6,fire:[4,4]}))
 const {heroes,result,opening}=resolveBossTurn(ready,hydra,announce(ready),{perBlock:4})
 assert.deepEqual([result.outcome,result.strike,result.fullBlocks,result.echo,result.reflected],
  ['win',null,0,0,0])
 assert.deepEqual([heroes.turn,heroes.boss,heroes.ward,heroes.fire,opening],[1,0,6,[4],null])
 assert.deepEqual(shields(heroes),[8,8,8])
 assert.throws(()=>resolveBossTurn(heroes,hydra,announce(heroes)),/skončil/)
})

test('Keeper and the last defender can fall together without an extra heal or turn',()=>{
 const ready=guard(begin(party,{hp:{aegis:1,chronos:0,ember:0},boss:4,maxBoss:136,charge:6}))
 ready.turn=9
 const {heroes,result,opening}=resolveBossTurn(ready,keeper,announce(ready),{lastActor:0})
 assert.equal(result.strike.name,'Časová pečiatka')
 assert.deepEqual([result.strike.force,result.strike.forces[0],result.reflected],[11,19,4])
 assert.deepEqual([result.outcome,heroes.boss,life(heroes),heroes.turn,opening],['draw',0,[0,0,0],9,null])
})

test('Keeper tracks the actual recipient, remaining energy and the phase at announcement',()=>{
 const ready=begin(party,{boss:70,maxBoss:136,fire:[4]})
 const first=resolveBossTurn(ready,keeper,announce(ready),{redirect:1})
 assert.deepEqual([first.result.strike.phase,first.opening.before,first.opening.prev],[1,65,1])
 const second=resolveBossTurn(first.heroes,keeper,first.opening)
 assert.deepEqual([second.result.strike.phase,second.result.strike.target],[2,[0]])
 const spent=resolveBossTurn({...first.heroes,energy:0},keeper,first.opening)
 assert.deepEqual(spent.result.strike.forces,[8,8,8])
})

test('Keeper, deal 13 damage case: 128 HP less 5 fire, 12 echo and 7 reflection leaves 104',()=>{
 const ready=guard(begin(['aegis','elixir','ember'],{boss:128,maxBoss:136,charge:6,energy:2,fire:[4]}))
 ready.turn=2
 const {heroes,result}=resolveBossTurn(ready,keeper,{...announce(ready),prev:0},{perBlock:4})
 assert.deepEqual(result.blocked,[5,5,5])
 assert.deepEqual([result.tick,result.echo,result.reflected,heroes.boss],[5,12,7,104])
 assert.deepEqual(life(heroes),life(ready))
})

test('Healing never retargets the current strike. Deferred healing changes only the next announcement',()=>{
 const ready=begin(['aegis','chronos','elixir'],{hp:{aegis:30,elixir:20},hand:['t']})
 const cast=resolveCard(ready,'t',[{type:'heal',target:'aegis',amount:6}])
 const {heroes,result,opening}=resolveBossTurn(cast,hydra,announce(ready))
 assert.deepEqual(result.strike.target,[1])
 assert.deepEqual(result.after.life,[36,19,20])
 assert.deepEqual(life(heroes),[37,19,20])
 assert.deepEqual(opening.openingLife,life(heroes))
})

test('Colossus recharges after reflection and applies the energy penalty only once',()=>{
 const ready=guard(begin(party,{boss:150,maxBoss:150,ward:4,charge:6,fire:[4]}))
 ready.turn=3
 const opening={...dashboard.start(life(ready)),turn:3}
 const step=resolveBossTurn(ready,dashboard,opening)
 assert.deepEqual([step.result.wardAtImpact,step.heroes.ward,step.heroes.boss],[0,4,145])
 assert.deepEqual([step.heroes.energy,step.opening.e],[3,3])
 const next=resolveBossTurn(step.heroes,dashboard,step.opening)
 assert.equal(next.heroes.energy,4)
})

test('Auditor strips protection without feeding blocks, echo or reflection',()=>{
 const ready=guard(begin(party,{boss:168,maxBoss:168,charge:6}))
 ready.turn=2
 const opening={...auditor.start(life(ready)),turn:2}
 const {heroes,result}=resolveBossTurn(ready,auditor,opening,{perBlock:4})
 assert.deepEqual(result.stripped,[5,5,5])
 assert.deepEqual(result.blocked,[3,3,3])
 assert.deepEqual([result.echo,result.reflected,heroes.boss],[0,4,164])
 assert.deepEqual(life(heroes),[43,27,23])
 assert.deepEqual(shields(heroes),[0,0,0])
})

// Re-run the handoff matrix through the joint path with a second dose queued.
// The standalone reference uses the raw forces, never the post-impact HP.
test('B3 and B4 agree on all 59,040 joint openings, including unspent fire and next shields',async()=>{
 let base=0,guarded=0
 const orders=trios.flatMap(([a,b,c])=>[[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]])
 for(const id of ['hydra','keeper','inbox','dashboard','query','sas','meeting','auditor','hallucination','corporate']){
  const model=await import('./b4/'+id+'.mjs')
  const boss=model[id].maxHp
  for(const team of orders)for(let mask=1;mask<8;mask++){
   const hp=Object.fromEntries(team.flatMap((h,i)=>mask&(1<<i)?[]:[[h,0]]))
   const s=begin(team,{hp,boss,maxBoss:boss,fire:[4,3],charge:6})
   let opening=model.start?model.start(life(s)):announce(s)
   s.ward=opening.ward??0
   if(id==='inbox')opening.openingHand=[]
   if(id==='hallucination')opening=model.identify({...opening,openingHand:[],layout:0},[]).after
   const aegis=s.team.findIndex(h=>h.id==='aegis'&&h.hp)
   for(const ready of aegis<0?[s]:[s,guard(s)]){
    const effects={lastActor:ready.usedBy?aegis:null}
    const label=[id,...team,mask,ready.usedBy].join('/')
    const snapshot=structuredClone([ready,opening,effects])
    const {heroes,result}=resolveBossTurn(ready,model,opening,effects)
    assert.deepEqual([ready,opening,effects],snapshot,label)
    const incoming=Object.fromEntries(result.strike.target.map(i=>[team[i],result.strike.forces[i]]))
    const reference=endTurn(ready,incoming)
    assert.equal(result.wardAtImpact??heroes.ward,reference.ward,label)
    assert.deepEqual({...heroes,ward:reference.ward},reference,label)
    if(ready.usedBy)guarded++
    else base++
   }
  }
 }
 assert.deepEqual([base,guarded],[50400,8640])
})
