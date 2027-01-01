import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cards,byId} from '../b2-cards.mjs'
import {begin} from '../b3-abilities.mjs'
import {corporate,start} from '../b4/corporate.mjs'
import {withMirror} from '../b7-hallucination-entry.mjs'
import {models} from './models.mjs'
import {decision} from './play.mjs'
import {campaign} from './paths.mjs'
import {rebuild} from './ledger.mjs'
import {prepare,equipped} from './fragments.mjs'

// Independent B7 replay. Reserve before the ordinary discard and add the
// survivor's key back only AFTER dealing. B7 alone charges every action.
function check(b,initial,trial){
 const m=models[b]
 let s=structuredClone(initial),carried=0
 if(trial.used.keeper){
  s.heroes.energy++
  if('e' in s.opening)s.opening.e++
  assert.equal(trial.used.keeper.energy,1)
 }
 for(const move of trial.moves){
  assert.deepEqual(move,decision(m,s,'average'))
  const h=s.heroes
  const key=move[0]==='end'&&trial.used.meeting&&!carried?h.hand[0]:null
  if(key)h.hand.shift()
  s=m.step(s,move).state
  if(s.outcome!=='active')continue
  const a=s.heroes
  if(key&&a.team.some(t=>t.hp&&t.id===byId.get(s.deck.find(c=>c.key===key).id).heroId)){
   a.hand.unshift(key)
   if(a.hand.length>5)a.pile.unshift(a.hand.pop())
   if(b===9)s.opening=withMirror(s.opening,s)
   carried++
  }
  const physical=[...a.hand,...a.pile,...s.discard]
  if(b===5&&s.removed!==null)physical.push(s.removed)
  assert.equal(new Set(physical).size,physical.length)
  assert.equal(physical.length,3*a.team.filter(t=>t.hp).length)
 }
 assert.deepEqual(s,trial.final)
 assert.equal(trial.turns,s.heroes.turn)
 assert.equal(trial.used.meeting?.carried??0,carried)
 assert.equal(trial.outcome,s.heroes.boss?'loss':s.heroes.team.some(h=>h.hp)?'win':'draw')
}

test('B8 · four unseen routes agree with B7 for complete states and paid Keeper / Meeting actions',()=>{
 let entries=0
 for(const seed of [6,10006])for(const rescue of ['elixir','nox']){
  const path=campaign(seed,rescue,'average',{control:true})
  assert.ok(path.completed)
  rebuild(10,path.record,{visit({b,a,attempt,before,moves}){
   if(b<3||a)return
   entries++
   const original=structuredClone(attempt.initial)
   const play=ids=>equipped(b,attempt.initial,prepare(b,before,ids),{trace:true})
   const base=play([])
   assert.deepEqual(base.moves,moves)
   assert.deepEqual(base.final,attempt.final)
   check(b,original,play(['keeper']))
   if(b>=8){
    check(b,original,play(['meeting']))
    check(b,original,play(['keeper','meeting']))
   }
   assert.deepEqual(attempt.initial,original)
  }})
 }
 assert.equal(entries,32)
})

test('B8 · every paired subset has its expected denominator and matched baseline',()=>{
 const {story,returns,batches}=JSON.parse(readFileSync(new URL('./slots.json',import.meta.url)))
 for(const g of [story,returns,...batches]){
  for(const [b,r] of Object.entries(g.bosses)){
   const n=g===returns?10:Number(b)-1
   const weights=[1,n,n*(n-1)/2,n*(n-1)*(n-2)/6]
   for(const [k,s] of Object.entries(r)){
    assert.equal(s.n,r[0].n*weights[k])
    assert.equal(s.baseWin,r[0].win*weights[k])
    assert.equal(s.win-s.baseWin,s.saved-s.lost)
   }
  }
  const sum=map=>Object.values(map).reduce((a,b)=>a+b.n,0)
  assert.equal(sum(g.single),g.capacity[1].n)
  assert.equal(sum(g.pairs),g.capacity[2].n)
  assert.equal(sum(g.marginal),g.capacity[1].n+2*g.capacity[2].n+3*g.capacity[3].n)
 }
})

// A B3 hand fixture, kept outside the empirical slots sample. The returned
// second key must not reduce the number of cards that Oracle really drew.
test('B8 · Oracle-3 returns h and draws two cards, Hallucination repeats both',()=>{
 const path=campaign(6,'elixir','average',{control:true})
 const j=rebuild(10,path.record)
 const hand=['Oracle-3','h','r','Oracle-1','u'],pile=['w','p','a','Oracle-2']
 const deck=[...hand,...pile].map(key=>({key,id:cards.find(c=>c.key===key).id,tier:'I'}))
 const heroes=begin(['chronos','ember','oracle'],{boss:corporate.maxHp,maxBoss:corporate.maxHp,hand,pile})
 const opening=start(heroes.team.map(h=>h.hp))
 const state=models[10].battle({deck,first:{heroes,opening,rng:47,discard:[],loan:0,perBlock:0,outcome:'active'}})
 const trial=equipped(10,state,prepare(10,j,['hallucination'],{returning:true}),{style:'beginner',trace:true})
 assert.deepEqual(trial.moves[0],['Oracle-3','h'])
 assert.deepEqual([trial.used.hallucination.turn,trial.used.hallucination.drawn],[1,2])
})
