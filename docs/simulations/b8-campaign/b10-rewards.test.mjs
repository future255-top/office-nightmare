import test from 'node:test'
import assert from 'node:assert/strict'
import {rewardPairs,engine,setup} from './synergy.mjs'
import {cards} from '../b2-cards.mjs'
import {models} from './models.mjs'
const card=k=>cards.find(c=>c.key===k)
function scenario({keys,id},mode){
 const team=[...new Set([...keys.map(k=>card(k).heroId),'aegis','chronos','ember'])].slice(0,3)
 const budget=keys.reduce((s,k)=>s+card(k).cost,0)
 let s=setup(8,team,1,budget)
 const h=s.heroes,o=s.opening
 const extra=keys.map(card).find(c=>c.kind==='additional')
 const swap=s.deck.findIndex(c=>card(c.key).heroId===extra.heroId&&!keys.includes(c.key))
 assert(swap>=0)
 s.deck[swap]={key:extra.key,id:extra.id,tier:'I'}
 const others=s.deck.map(c=>c.key).filter(k=>!keys.includes(k))
 const draws=[69,70,75,80].includes(id)
 h.hand=draws?[keys[0]]:keys.slice()
 while(h.hand.length<(id===68?3:5))h.hand.push(others.shift())
 h.pile=draws?[keys[1],...others]:others
 s.discard=[]
 h.ward=o.ward=[57,71,73,78,83].includes(id)?20:0
 if([57,71].includes(id))h.ward=o.ward=id===57?5:8
 if(id===83)h.ward=o.ward=17
 if([59,67,69,73,79,83].includes(id))h.team.forEach(t=>t.shield=24)
 if([60,61,65,66,67,74,76,81].includes(id))h.team.forEach(t=>t.hp-=id===66?2:id===76?12:18)
 if([71,72,73,78].includes(id))h.curseUntil=1
 if(id===85)h.round.triggered.push('oracle')
 if(id===61){h.team[0].hp=10;h.team[1].hp=h.team[1].max-4}
 if(id===67)h.team.slice(1).forEach(t=>t.hp=8)
 o.life=h.team.map(t=>t.hp);o.openingLife=o.life.slice()
 o.sh=h.team.map(t=>t.shield);o.e=h.energy=budget
 const e=engine(8,mode,5,2,models[8],null,true)
 for(const k of keys){
  const c=card(k)
  const move=c.target==='ally'?[k,[59,60,61].includes(id)?team.indexOf('aegis'):0]:
   c.effect==='scry'?[k,0]:c.effect==='redraw'?[k,s.heroes.hand.find(v=>!keys.includes(v))]:[k]
  s=e.play(s,move).state
 }
 assert.deepEqual(e.count.used,[id])
 assert.equal(e.count.refunds,1)
 const now=structuredClone(s.heroes),intent=models[8].intent(s)
 const after=e.play(s,['end']).state.heroes
 return {now,after,intent}
}
for(const recipe of rewardPairs)test('reward '+recipe.id,()=>{
 const c=scenario(recipe,'C'),a=scenario(recipe,'A')
 assert.equal(c.now.energy,a.now.energy)
 assert.notDeepEqual([c.now,c.after],[a.now,a.after])
 if(recipe.id===61)assert.equal(c.now.team[1].hp-a.now.team[1].hp,3)
 if(recipe.id===68)assert.equal(c.after.hand.length-a.after.hand.length,1)
 if(recipe.id===83){
  assert.equal(a.now.boss-c.now.boss,3)
  assert.equal(c.now.ward-a.now.ward,3)
 }
 if(recipe.id===84){
  assert.equal(a.intent.force-c.intent.force,2)
  assert.deepEqual(c.now.team.map(t=>t.shield),a.now.team.map(t=>t.shield))
 }
})
