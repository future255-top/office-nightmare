import test from 'node:test'
import assert from 'node:assert/strict'
import {main,mp,contracts,rescuable} from './reference4.mjs'
import {kitchenPort} from './kitchen4.mjs'
import * as K from './kitchen.mjs'
import {route} from './rescues.mjs'
import {required} from './campaign.mjs'
const g=await main('v2/campaign/progression.mjs')
const {cards}=await main('docs/simulations/b2-cards.mjs')
const {changeDifficulty}=await main('v2/live/contracts.mjs')
const {packetEvents}=await mp('contracts'),{ks9}=await mp('ks9')
const api={progression:g,cards,changeDifficulty,packetEvents}
test('B11.5 × C2 × MP37 · 84 návštev so zmenami a návratom',()=>{
 let count=0
 for(const name of rescuable)for(const d of contracts){
  const first=name.toLowerCase(),run='c'+name+contracts.indexOf(d),seed=47
  let book=g.initialBook(),s=K.create(run,d),inactive={},rev=0
  for(let win=1;win<=12;win++){
   const team=['chronos','aegis',required[win]??'ember']
   if(win%3){
    const won=g.recordVictory(book,win,team,route(first),seed)
    const options=g.rewardChoices(won.book)
    book=g.confirmUpgrade(won.book,options.find(c=>c.branch==='A')??options[0])
    if(win===2)inactive.ember='h'
    continue
   }
   const port=kitchenPort(api,{run,slot:1,before:book,seed,first,win,team,inactive})
   const act=cmd=>{
    const row=port.advance(s,cmd,'d'+(++rev))
    s=K.restore(row.snapshot)
    assert.equal(s.events.length,0)
    assert.ok(ks9(K).kitchen(row.snapshot,{run,rescued:s.rescued,difficulty:s.difficulty,chapter:win}))
    return row
   }
   const opened=act({type:'enter'})
   assert.equal(opened.out.filter(e=>e.type==='kitchen').length,1)
   assert.throws(()=>act({type:'enter'}))
   assert.equal(s.present.length,Math.min(3+win,10))
   assert.ok(s.present.every(h=>s.health[h].hp===K.maxHP[h]&&!s.health[h].down))
   assert.ok(!s.equipped.ember.includes('ember-pretazenie'))
   act({type:'skip'})
   const list=K.view(s)
   act({type:'talk',id:list.talks[0].id});act({type:'dismiss'})
   const chapter=list.chapters[0]
   act({type:'chapter',id:chapter.id});act({type:'next'});act({type:'pause'})
   act({type:'chapter',id:chapter.id})
   while(s.active)act({type:'next'})
   assert.ok(s.read.includes(chapter.id))
   const value=s.difficulty===contracts[0]?contracts[1]:contracts[0]
   assert.equal(act({type:'difficulty',value}).out[0].type,'difficulty')
   if(win>=9){
    const id=K.view(s).branches[0]
    act({type:'branch',id,value:s.owned[id].branch==='A'?'B':'A'})
    assert.equal(s.bonuses.length,win===9?1:2)
    act({type:'team',team:['chronos','aegis',required[win+1]]})
   }else assert.equal(K.view(s).branches.length,0)
   const left=act({type:'leave'})
   assert.deepEqual(left.exit.team,s.team)
   assert.throws(()=>act({type:'difficulty',value}))
   const again=act({type:'return',...K.previewReturn(s,'Skúšobný pokus'),confirm:true})
   assert.equal(again.out.length,0)
   const last=act({type:'leave'})
   assert.deepEqual(last.result,left.result)
   book=last.result.book;inactive=last.result.inactive
   assert.equal(book.stage,win)
   for(const id in s.owned)assert.deepEqual(s.owned[id],book.owned[id])
   count++
  }
 }
 assert.equal(count,84)
})
