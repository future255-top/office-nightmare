import test from 'node:test'
import assert from 'node:assert/strict'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {routeFor} from '../../docs/simulations/b1-routes.mjs'
import {required} from '../../docs/simulations/b8-campaign/d4.mjs'
import {initialBook,recordVictory,confirmUpgrade,rewardChoices,description,progress,inventory,prepareCards,teamCards} from './progression.mjs'
const original=['aegis','chronos','ember']
const route=routeFor('elixir')
const copy=x=>JSON.parse(JSON.stringify(x))
function win(book,team=original,path=route,changes=[]){
 return recordVictory(book,book.stage+1,team,path,47,changes)
}
function pay(book,key){
 return confirmUpgrade(book,{key,tier:'II'})
}
test('80 distinct specializations from legal victory sequences and 40 ownership histories',()=>{
 const names=new Set()
 for(const {heroId,key} of cards){
  let book=initialBook()
  const starter=original.includes(heroId)
  const path=starter?route:routeFor(heroId)
  const team=starter?original:['aegis','chronos',heroId]
  for(let stage=1;stage<=7;stage++){
   const prev=copy(book)
   book=win(book,stage===1?original:team,path).book
   assert.equal(prev.stage,stage-1)
   if(stage===7)break
   const choices=rewardChoices(book)
   assert.ok(choices.every(c=>c.tier==='II'))
   if(book.pending){
    const option=choices.find(c=>c.key===key)??choices[0]
    book=pay(book,option.key)
   }
  }
  const master=rewardChoices(book).filter(x=>x.key===key)
  assert.deepEqual(master.map(x=>x.branch),['A','B'],key)
  for(const choice of master){
   const next=confirmUpgrade(book,choice)
   assert.equal(description(next,key),choice.text)
   names.add(choice.text.split('**')[1])
   assert.throws(()=>confirmUpgrade(next,choice))
   assert.equal(inventory(next,heroId).find(c=>c.key===key).branch,choice.branch)
  }
 }
 assert.equal(names.size,80)
})
test('15 victories · ten paid upgrades, two reserve cards, mandatory heroes, replayable respec at 9 and 12 only',()=>{
 let book=initialBook(),count=0,free=0
 const history=[]
 for(let stage=1;stage<=15;stage++){
  const team=required[stage]?['aegis','chronos',required[stage]]:original
  const changes=[9,12].includes(stage)?[{key:'a',branch:stage===9?'B':'A'}]:[]
  if(required[stage])assert.throws(()=>win(book))
  if(!changes.length)assert.throws(()=>win(book,team,route,[{key:'a',branch:'B'}]))
  const won=win(book,team,route,changes)
  if(won.free){
   assert.ok([9,12].includes(stage))
   assert.ok(!team.includes(won.free.hero))
   assert.equal(inventory(won.book,won.free.hero).find(c=>c.key===won.free.key).tier,'II')
   free++
  }
  book=won.book
  if(changes.length)assert.equal(inventory(book,'chronos').find(c=>c.key==='a').branch,changes[0].branch)
  const event={team,changes}
  if(book.pending){
   const choices=rewardChoices(book)
   const {key,tier,branch}=choices.find(c=>c.key==='a')??choices[0]
   event.choice={key,tier,branch}
   book=confirmUpgrade(book,event.choice)
   count++
  }
  history.push(event)
  assert.deepEqual(progress(copy(history),route,47).book,book)
 }
 assert.equal(count,10)
 assert.equal(free,2)
 assert.throws(()=>win(book))
 assert.throws(()=>prepareCards(book,original,{}, {},[]))
})
test('locked, newly rescued and reserve heroes cannot take a reward for an earlier victory',()=>{
 assert.throws(()=>win(initialBook(),['chronos','aegis','elixir']))
 const first=win(initialBook()).book
 assert.throws(()=>win(first))
 assert.throws(()=>pay(first,'l'))
 assert.throws(()=>pay(first,'A'))
 const next=win(pay(first,'a'),['elixir','aegis','ember'])
 assert.deepEqual(next.unlocked,['A','C'])
 assert.throws(()=>pay(next.book,'u'))
 assert.throws(()=>pay(next.book,'E'))
 assert.throws(()=>prepareCards(next.book,original,{}, {},[]))
 assert.equal(pay(next.book,'C').pending,null)
})
test('equipment · free unlock, no lost ranks, only discovered changes, team sizes and attack guards',()=>{
 const won=win(pay(win(initialBook()).book,'a'))
 assert.deepEqual(won.unlocked,['A','B','C'])
 const book=pay(won.book,'C')
 const before=copy(book)
 const swap=prepareCards(book,original,{}, {ember:'h'},[2,62])
 assert.deepEqual(swap.gained,[62])
 assert.deepEqual(swap.lost,[2])
 assert.equal(swap.active.length,9)
 assert.equal(swap.active.find(c=>c.key==='C').tier,'II')
 const back=prepareCards(book,original,swap.inactive,{ember:'C'},[])
 assert.deepEqual(back.lost,[])
 assert.equal(inventory(book,'ember',back.inactive).find(c=>c.key==='C').tier,'II')
 assert.deepEqual(book,before)
 assert.throws(()=>prepareCards(book,original,{}, {aegis:'d'},[]))
 assert.throws(()=>prepareCards(book,original,{}, {aegis:'C'},[]))
 assert.throws(()=>prepareCards(book,original,{}, {hex:'Hex-0'},[]))
 assert.throws(()=>teamCards(book,['aegis','aegis','chronos']))
 assert.throws(()=>inventory(book,'elixir',{elixir:'x'}))
 const path=routeFor('hex'),team=['hex','aegis','chronos']
 let s=pay(win(initialBook()).book,'a')
 s=pay(win(s,team,path).book,'v')
 s=win(s,team,path).book
 assert.throws(()=>prepareCards(s,team,{}, {hex:'Hex-0'},[]))
 assert.ok(prepareCards(s,team,{}, {hex:'Hex-1'},[]).active.some(c=>c.key==='Hex-3'))
})
