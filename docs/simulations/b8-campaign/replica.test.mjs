import test from 'node:test'
import assert from 'node:assert/strict'
import {bank,dialogue} from './banter.mjs'
import {replicator,imitation,interruption} from './replicator.mjs'
import {recipes} from './synergy.mjs'
import {initial} from './length.mjs'
import {cards} from '../b2-cards.mjs'
import {initialHealth} from '../b5/recovery.mjs'
const slots=cards.filter(c=>c.kind==='base').map(c=>({id:c.id,tier:'I'}))
const owner=k=>cards.find(c=>c.key===k).heroId
const m=replicator(17)
function start(keys,hp=170){
 const team=[...new Set([...keys.map(owner),'chronos','ember','aegis'])].slice(0,3)
 const state=initial({hp:initialHealth(team.filter(x=>!['chronos','ember','aegis'].includes(x))),seed:3},'Replicator',team,slots)
 state.opening.before=state.opening.boss=state.heroes.boss=hp
 state.heroes.hand=keys
 state.heroes.pile=state.deck.map(c=>c.key).filter(k=>!keys.includes(k))
 return m.start(state)
}
test('first card persists for two turns, no ultima, strict half HP',()=>{
 let s=start(['a','u','g'],85)
 assert.equal(s.scan.targets.length,1)
 s.scan.targets=['chronos']
 s.heroes.charge=6
 const ult=m.moves(s).find(([k])=>k.startsWith('!'))
 assert.deepEqual(m.step(s,ult).state.scan.copies,{})
 for(const k of ['a','u','end'])s=m.step(s,[k]).state
 assert.deepEqual(s.scan.copies.chronos,['attack',4])
 assert.equal(s.scan.left,1)
 assert.equal(m.step(s,['end']).state.scan.targets.length,2)
})
test('all 45 pairs require matching targets and order',()=>{
 for(const {keys} of recipes.slice(0,45)){
  const ids=keys.map(owner)
  assert.equal(interruption(keys,ids,false),10)
  assert.equal(interruption(keys,ids.slice(0,1),false),0)
  assert.equal(interruption([...keys].reverse(),ids,false),0)
 }
})
test('all ten trios in each phase, no double reward',()=>{
 for(const hp of [170,84])for(const {keys} of recipes.slice(45)){
  let s=start(keys,hp)
  for(const key of keys){
   const move=m.moves(s).find(([k])=>key===k)
   assert.ok(move,key)
   s=m.step(s,move).state
  }
  assert.equal(s.scan.broken,15)
  assert.deepEqual(s.scan.copies,{})
  assert.equal(s.secret,true)
  assert.notEqual(interruption(keys,s.scan.targets,true),15)
 }
})
test('copy caps for all 40 cards',()=>{
 for(const {id} of cards){
  const [kind,v]=imitation({id,tier:'II'})
  assert.ok(v>=0&&v<={attack:8,shield:8,heal:7,energy:3,weak:2}[kind],id)
 }
})
test('dialogue budget, priority, silence, living heroes, retry variation',()=>{
 assert.equal(Object.keys(bank).length,17)
 for(const prompts of Object.values(bank))assert.equal(new Set(prompts).size,3)
 const history=new Map(),team=[{id:'chronos',hp:0},{id:'ember',hp:1},{id:'aegis',hp:1}]
 const d=dialogue(1,history)
 const first=d.say(1,['scan','pair'],team)
 assert.equal(first.event,'pair')
 assert.ok(first.hero&&first.hero!=='chronos')
 assert.equal(d.say(2,['triple'],team),undefined)
 for(let t=3;t<=30;t++)d.say(t,Object.keys(bank),team)
 assert.ok([3,4].includes(d.lines.length))
 assert.ok(d.lines.filter(x=>x.hero).length<=2)
 assert.notEqual(dialogue(1,history).say(1,['pair'],team).text,first.text)
})
test('matched opening replies and no dialogue when no hero is available',()=>{
 const seen=new Set()
 for(let i=1;i<=100;i++){
  const l=dialogue(i).say(1,['open'],[{id:'chronos',hp:30}])
  assert.equal(l.reply.includes('Len raz'),l.text.includes('Raz stačí'))
  seen.add(l.reply)
 }
 assert.equal(seen.size,3)
 assert.equal(dialogue(2).say(1,['open'],[{id:'chronos',hp:0}]).reply,undefined)
})
test('unplayed hero adds four to only one strike, break cancels both copies',()=>{
 const s=start(['a','u','g'],84)
 s.scan.left=1
 const base=m.intent({...s,scan:{...s.scan,broken:10}}).forces
 assert.equal(m.intent(s).forces.reduce((n,x,i)=>n+x-base[i],0),8)
 s.scan.copies={[s.scan.targets[0]]:['heal',7],[s.scan.targets[1]]:['shield',8]}
 const n=m.step(s,['end']).state
 assert.equal(n.heroes.boss,91)
 assert.equal(n.heroes.ward,8)
 s.scan.broken=10
 const b=m.step(s,['end']).state
 assert.equal(b.heroes.boss,84)
 assert.equal(b.heroes.ward,0)
})
