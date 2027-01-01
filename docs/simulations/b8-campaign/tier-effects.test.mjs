import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cards} from '../b2-cards.mjs'
import {begin} from '../b3-abilities.mjs'
import {castModelCard} from '../b7-model-cards.mjs'
import {pair,record,settle} from '../b7-mastery.mjs'
import {allRecipes} from './synergy.mjs'
for(const c of cards)for(const branch of ['A','B']){
 const k=c.key,id=k+':'+branch
 test(id,()=>{
  const team=[...new Set([c.heroId,'chronos','aegis','ember'])].slice(0,3)
  const keys=cards.filter(x=>team.includes(x.heroId)&&x.key!==k).sort((a,b)=>a.cost-b.cost).map(x=>x.key)
  const other=keys.pop(),pile=keys.slice(0,5)
  if(k==='Oracle-0')pile[2]=keys.at(-1)
  const h=begin(team,{hand:[k,other],pile,energy:c.cost||3,ward:6,
   fire:['x','w','u'].includes(k)?[3,3]:[],hp:Object.fromEntries(team.map(x=>[x,4]))})
  h.team[0].shield=5;h.team[2].shield=3
  if(k==='l'||k==='Nexus-3')h.team[1].hp=h.team[1].max-1
  if(k==='Aurora-3')h.team[2].hp=h.team[2].max
  h.curseUntil=1
  if(k==='Oracle-1')h.round.triggered.push('oracle')
  const intent=()=>({target:['A:B','Nox-2:B'].includes(id)?[0,1,2]:[1]})
  function run(variant){
   const deck=[{id:c.id,key:k,tier:'II',branch:variant}]
   const s={opening:{},heroes:h,deck,discard:[],previousHero:team[0],previousDirect:9}
   const move=c.target==='ally'?[k,1]:k==='Oracle-0'?[k,variant==='A'?4:0]:k==='Oracle-3'?[k,other]:[k]
   const n=castModelCard(s,move,{intent},()=>({}),intent)
   const a=n.heroes,trace={play:[],fire:[]}
   record(trace,n,k)
   if(['a:B','h:B'].includes(id)){
    const recipe=allRecipes.find(r=>r.keys.length===2&&r.keys.includes(k))
    pair(a,deck,recipe.keys,trace)
    const snapshot=structuredClone(a)
    pair(a,deck,recipe.keys,trace)
    assert.deepEqual(a,snapshot)
   }
   const next=structuredClone(a);next.turn++
   for(const t of next.team)t.shield=0
   settle(a,next,{blocked:[0,5,0],loss:[0,0,0],fullBlocks:1},trace)
   if(variant){assert.deepEqual(trace.play,[id]);assert.deepEqual(trace.fire,[id])}
   delete a.round.master;delete a.round.late
   return [a,next.boss,next.ward,next.team,n.loan,n.guard,n.regen,n.perBlock,n.weakPower]
  }
  assert.notDeepEqual(run(branch),run(null))
 })
}

import {campaign} from './campaign15.mjs'
const probe={mode:'C2',trial:'D',light:true,fast:true,live:true,master:'mixed'}
test('specific Aurora route keeps Dashboard ward inside remaining capacity',()=>{
 const focusCard=cards.find(c=>c.key==='Aurora-0')
 const r=campaign(40025,'aurora',false,'none',.75,{...probe,master:'A',focusCard,focusStage:4,stop:4})
 assert.equal(r.rows.at(-1).stage,4)
 assert.ok(r.rows.at(-1).win)
})
test('actual campaign pays once per win and changes branches only at kitchens',()=>{
 const r=campaign(1,'elixir',false,'none',.75,probe)
 assert.ok(r.won)
 assert.deepEqual(r.rows.filter(y=>y.change).map(y=>y.stage),[9,12])
 assert.deepEqual(r.rows.filter(y=>y.earned).map(y=>y.stage),[1,2,4,5,7,8,10,11,13,14])
 assert.ok(r.rows.every(y=>!y.earned||y.win))
 assert.ok(r.rows.every(y=>y.stage>=8||!y.play.length))
 assert.ok(r.rows.some(y=>y.fire.length))
})
