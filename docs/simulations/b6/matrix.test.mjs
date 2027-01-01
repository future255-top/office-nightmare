import test from 'node:test'
import assert from 'node:assert/strict'
import {bossIds} from './fragments.mjs'
import {challengeCatalog} from './challenges.mjs'
import {fragmentLoadouts} from './slots.mjs'
import {prepare,party,json,shield,hit,life} from './challenge-fixtures.mjs'
import {beginLoadoutBattle,restoreLoadoutBattle,resolveLoadoutCard,resolveLoadoutUltimate,
 resolveLoadoutTurn,repeatLoadoutDraw,resolveLoadoutMeetingTurn} from './effects.mjs'
import * as hydra from '../b4/v21/hydra.mjs'
import * as final from '../b4/corporate.mjs'
import {cardCost} from '../b3-abilities.mjs'

const ledger={campaignId:'A',owned:[...bossIds]}
const goals=Object.values(challengeCatalog).flat().map(x=>x.id)
const claimed={campaignId:'A',completed:goals,claimed:goals}
function ready(ids,i=0,boss='corporate'){
 const setup=prepare(boss,ledger,claimed,ids)
 for(const id of ids){
  const g=challengeCatalog[id][i]
  if(g.rule)setup[id+'Rule']=g.rule
  if(g.turn)setup.keeperTurn=g.turn
 }
 return setup
}
const all=[[],...fragmentLoadouts({...ready([]),capacity:3})]

test('QA2 · each campaign prefix and capacity vs independent subset filter',()=>{
 assert.deepEqual([0,1,2,3].map(n=>all.filter(x=>x.length===n).length),[1,10,45,120])
 for(let n=0;n<=10;n++)for(const capacity of [1,2,3]){
  const owned=bossIds.slice(0,n)
  const plan={ledger:{campaignId:'A',owned},capacity}
  for(const back of [false,true]){
   if(!n&&back)continue
   if(back)plan.encounter={mode:'challenge',campaignId:'A',bossId:owned[0],battleId:'R'}
   const expected=all.filter(ids=>ids.length<=capacity&&ids.every(id=>n>=2&&owned.includes(id)&&(back||id!=='corporate')))
   assert.deepEqual([[],...fragmentLoadouts(plan)],expected)
   if(n>=9&&capacity===3)assert.equal(expected.length,n===10&&back?176:130)
  }
 }
})

function path(ids,i){
 const s=ready(ids,i)
 const stages=[]
 let b=beginLoadoutBattle(s,party,{boss:192,maxBoss:192,hand:['a','d','u'],energy:4})
 b.opening=final.start(life(b))
 function push(next){
  b=restoreLoadoutBattle(s,json(next))
  stages.push(json(b))
 }
 push(b)
 for(const [key,n] of [['a',8],['d',4],['u',10]])push(resolveLoadoutCard(s,b,key,[hit(n)]))
 push(resolveLoadoutTurn(s,b,final,b.opening,{lastActor:2}))
 const events=stages.flatMap(b=>b.activations)
 assert.equal(new Set(events.map(e=>e.id)).size,events.length)
 assert.equal(b.heroes.energy,4+Number(ids.includes('keeper')&&i===1))
 assert.ok(events.every(e=>ids.includes(e.id)))
 return stages
}
test('QA2 · all 176 sets with claimed options at three settings, reversed clicks and JSON',()=>{
 for(const ids of all)for(let i=0;i<3;i++)assert.deepEqual(path(ids,i),path([...ids].reverse(),i))
 const last=path(['query','dashboard','auditor'],1)[3]
 assert.deepEqual(last.activations.map(e=>e.id),['query','auditor','dashboard'])
 assert.equal(last.heroes.team.reduce((n,h)=>n+h.shield,0),9)
})

test('QA2 · Elixir overflow with split Dashboard shields, dead excluded',()=>{
 const s=ready(['dashboard','keeper','hydra'],1)
 const b=beginLoadoutBattle(s,['elixir','aegis','chronos'],{hp:{aegis:44,chronos:0},charge:6})
 const x=resolveLoadoutUltimate(s,b,'elixir')
 assert.deepEqual(x.heroes.team.map(h=>h.shield),[7,5,0])
 assert.ok(x.heroes.team.slice(0,2).every(h=>h.hp===h.max))
 assert.equal(life(x)[2],0)
 assert.deepEqual(restoreLoadoutBattle(s,json(x)).heroes,x.heroes)
})

test('QA2 · no unsafe shield total even after first Dashboard trigger',()=>{
 const s=ready(['dashboard','keeper'])
 const b=beginLoadoutBattle(s,party,{hand:['g','v']})
 const x=resolveLoadoutCard(s,b,'g',[shield('aegis',5)])
 const before=json(x)
 assert.throws(()=>resolveLoadoutCard(s,x,'v',[shield('aegis',Number.MAX_SAFE_INTEGER)]),RangeError)
 assert.deepEqual(json(x),before)
})


test('QA2 · last draw reward, discount, carry and delayed energy share one turn',()=>{
 const s=ready(['meeting','hallucination','keeper'],2,'hydra')
 s.keeperTurn=2
 const deck=['Oracle-0','a','v','g','r','u','d','Oracle-1','Oracle-2']
 const b=beginLoadoutBattle(s,['oracle','aegis','chronos'],{charge:6,hand:deck.slice(0,3),pile:deck.slice(3)})
 const u=resolveLoadoutUltimate(s,b,'oracle')
 const req={campaignId:'A',battleId:s.battleId,turn:1,sequence:1,confirmed:true}
 const x=repeatLoadoutDraw(s,u,req).step
 assert.deepEqual(x.activations[0].drawn,['Oracle-2','u'])
 assert.equal(repeatLoadoutDraw(s,x,req).reason,'already-used')
 assert.equal(cardCost(x.heroes,'g'),1)
 const y=resolveLoadoutCard(s,x,'g',x.heroes.team.map(h=>shield(h.id,5)))
 assert.equal(y.heroes.energy,1)
 const next={hand:deck.slice(0,5),pile:deck.slice(5)}
 const move=resolveLoadoutMeetingTurn(s,y,hydra,{turn:1,before:80,life:life(b)},{...req,key:'Oracle-2'},{},next)
 assert.equal(move.reason,'carried')
 const z=restoreLoadoutBattle(s,json(move.step))
 assert.equal(z.heroes.energy,5)
 assert.equal(z.heroes.round.discount,null)
 assert.equal(z.heroes.hand[0],'Oracle-2')
 assert.equal(new Set([...z.heroes.hand,...z.heroes.pile]).size,deck.length)
 assert.deepEqual(z.activations.map(e=>e.id),['meeting','keeper'])
})
test('QA2 · lethal fire or reflection suppresses counter, otherwise cap at remaining HP',()=>{
 const s=ready(['hydra','keeper','meeting'],1,'hydra')
 for(const [boss,damage] of [[2,0],[7,0],[10,2]]){
  const b=beginLoadoutBattle(s,party,{boss,fire:[1]})
  b.heroes.round.reflect=true
  b.heroes.team[0].shield=50
  const x=resolveLoadoutTurn(s,b,hydra,{turn:1,before:boss,life:life(b)})
  assert.equal(x.result.outcome,'win')
  assert.equal(x.heroes.boss,0)
  assert.equal(x.activations.length,Number(!!damage))
  if(damage)assert.equal(x.activations[0].damage,damage)
 }
})
test('QA2 · owner falls before enhanced carry, no resurrection or phantom shield',()=>{
 const s=ready(['meeting','dashboard','keeper'],1,'hydra')
 const b=beginLoadoutBattle(s,party,{hp:{aegis:1},hand:['v']})
 const req={campaignId:'A',battleId:s.battleId,turn:1,key:'v',confirmed:true}
 const {reason,step}=resolveLoadoutMeetingTurn(s,b,hydra,{turn:1,before:80,life:life(b)},req,{redirect:0},{hand:['a'],pile:['u']})
 assert.equal(reason,'owner-fell')
 assert.equal(life(step)[0],0)
 assert.deepEqual(step.activations.map(e=>e.id),['keeper'])
 assert.equal(step.heroes.team[0].shield,0)
})
