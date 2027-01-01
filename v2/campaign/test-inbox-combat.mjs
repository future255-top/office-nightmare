import test from 'node:test'
import assert from 'node:assert/strict'
import {contracts} from '../live/contracts.mjs'
import {inboxRules} from '../live/inbox-rules.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
import {replayInbox} from '../live/inbox-combat.mjs'
import {memory,through,starters,winLines} from './inbox-fixtures.mjs'
import {inboxEntry,confirmInbox} from './path.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {initialHealth} from '../../docs/simulations/b5/recovery.mjs'
import {initial} from '../../docs/simulations/b8-campaign/length.mjs'
import {allRecipes,engine} from '../../docs/simulations/b8-campaign/synergy.mjs'
const seed=fightSeed(47,3),day=contracts[1]
const json=x=>JSON.parse(JSON.stringify(x))
for(const [i,name] of contracts.entries())test(name+' · restore after every action, victory and loss',()=>{
 const done=through(i),start=inboxEntry(confirmInbox(memory(done),done,starters)).battle
 const original=structuredClone(start),line=winLines[i]
 const m=inboxRules(name,seed),reference=engine(3,'C',4,2,m,null,true)
 let s=start
 for(const [j,move] of line.entries()){
  const out=replayInbox(start,name,seed,json(line.slice(0,j+1)))
  const expected=m.advance(s,reference.play(s,move))
  assert.deepEqual(out.battle,expected.state)
  assert.deepEqual(out.announcement,m.intent(expected.state))
  assert.deepEqual(out.last.result,expected.result)
  assert.deepEqual(out.found,[...new Set(reference.count.used)])
  s=out.battle
 }
 assert.equal(s.outcome,'win')
 assert.equal(s.heroes.boss,0)
 assert.throws(()=>replayInbox(start,name,seed,[...line,['end']]))
 const skipped=[]
 do{skipped.push(['end'])}while(replayInbox(start,name,seed,skipped).battle.outcome==='active')
 assert.equal(replayInbox(start,name,seed,skipped).battle.outcome,'loss')
 assert.deepEqual(start,original)
})

const card=k=>cards.find(c=>c.key===k)
// Deliberate laboratory setups, including heroes and cards that cannot
// coexist at the third encounter and extra energy for expensive sequences.
function scenario({keys,id}){
 const team=[...new Set([...keys.map(k=>card(k).heroId),...starters])].slice(0,3)
 const deck=team.flatMap(hero=>cards.filter(c=>c.heroId===hero)
  .sort((a,b)=>Number(keys.includes(b.key))-Number(keys.includes(a.key))).slice(0,3))
 const hp=initialHealth(team.filter(x=>!starters.includes(x)))
 const s=initial({hp,seed},3,team,deck.map(c=>({id:c.id,tier:'I'})))
 const h=s.heroes,o=s.opening
 const others=deck.map(c=>c.key).filter(k=>!keys.includes(k))
 const drawn=[69,70,75,80].includes(id)
 h.hand=drawn?[keys[0]]:keys.slice()
 while(h.hand.length<(id===68?3:5))h.hand.push(others.shift())
 h.pile=drawn?[keys[1],...others]:others
 o.openingHand=h.hand.map(id=>({id,owner:team.indexOf(card(id).heroId)}))
 h.energy=o.e=keys.reduce((sum,k)=>sum+card(k).cost,0)
 if(keys.includes('Hex-3'))h.curseUntil=1
 const moves=keys.map(k=>{
  const c=card(k)
  if(c.effect==='redraw')return [k,h.hand.find(x=>!keys.includes(x))]
  return c.target==='ally'||c.effect==='scry'?[k,0]:[k]
 })
 return {start:inboxRules(day,seed).announce(s),moves}
}
test('all 85 controlled sequences use the same order, refunds and delayed effects as the engine through the next deal',()=>{
 for(const r of allRecipes){
  const {start,moves}=scenario(r)
  const m=inboxRules(day,seed),ref=engine(3,'C',4,2,m,null,true)
  const bare=replayInbox(start,day,seed,[])
  assert.deepEqual(bare.found,[])
  let s=start,refunds=0
  for(const [i,move] of [...moves,['end']].entries()){
   const out=replayInbox(start,day,seed,[...moves,['end']].slice(0,i+1))
   refunds+=out.last.refund
   const expected=m.advance(s,ref.play(s,move))
   assert.deepEqual(out.battle,expected.state,'state '+r.id)
   assert.deepEqual(out.visible,ref.visible())
   assert.equal(refunds,ref.count.refunds)
   assert.ok(refunds<=2)
   assert.equal(out.found.includes(r.id),i>=moves.length-1,'discovery '+r.id)
   s=expected.state
  }
 }
})
test('no discarded or repeated action, no partial sequence in discoveries, no extra secret energy',()=>{
 const {start,moves}=scenario(allRecipes[45])
 const run=moves=>replayInbox(start,day,seed,moves)
 assert.throws(()=>run([['discard',[]]]))
 assert.throws(()=>run([['end',1]]))
 assert.throws(()=>run([moves[0],moves[0]]))
 assert.throws(()=>run([['!1']]))
 assert.deepEqual(run(moves.slice(0,1)).found,[])
 assert.deepEqual(run(moves.slice(0,2)).found,[10])
 const out=run(moves)
 assert.deepEqual(out.found,[10,46])
 assert.equal(out.last.refund,0)
 assert.equal(out.battle.heroes.energy,1)
 const next=run([...moves,['end']])
 assert.equal(next.battle.heroes.energy,4)
 assert.equal(next.battle.heroes.boss,out.battle.heroes.boss-6)
})
