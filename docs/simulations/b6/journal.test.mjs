import test from 'node:test'
import assert from 'node:assert/strict'
import {openJournal,commitJournal,restoreJournal,nextBoss} from './journal.mjs'
import {prepare,json} from './challenge-fixtures.mjs'
import {clears} from './challenge-cases.mjs'
import {bossIds} from './fragments.mjs'

const event=(j,kind,body)=>({campaignId:j.ledger.campaignId,revision:j.events.length,kind,...body})
const begin=(j,boss=nextBoss(j),selected=[])=>commitJournal(j,event(j,'begin',{setup:prepare(boss,j.ledger,j.challenges,selected)}))
const finish=j=>event(j,'finish',{battleId:j.active.battleId,confirmed:true,steps:json(clears[j.active.bossId](j.active))})
const close=j=>commitJournal(j,finish(j))
const resume=j=>{
 const restored=restoreJournal(openJournal(j.ledger.campaignId),json(j))
 assert.equal(restored.accepted,true)
 assert.deepEqual(restored.after,j)
 return restored.after
}
const fresh=openJournal('A'), live=begin(fresh), win=finish(live), won=commitJournal(live,win)
const claim=event(won,'claim',{id:'hydra-team',confirmed:true}), paid=commitJournal(won,claim)
const reject=(current,saved)=>{
 const before=json(current)
 const {accepted,after}=restoreJournal(current,saved)
 assert.equal(accepted,false)
 assert.equal(after,current)
 assert.deepEqual(current,before)
}

test('QA3 · pause before victory, partial steps and preview',()=>{
 assert.throws(()=>commitJournal(live,{...win,confirmed:false}))
 assert.throws(()=>commitJournal(live,{...win,steps:win.steps.slice(0,-1)}))
 assert.deepEqual(commitJournal(resume(live),win),won)
 assert.throws(()=>commitJournal(won,win))
 assert.throws(()=>commitJournal(won,{...win,revision:2}))
})
test('QA3 · interruption before claim and double click with old or fresh revision',()=>{
 assert.deepEqual(resume(won).challenges.claimed,[])
 assert.deepEqual(commitJournal(resume(won),claim),paid)
 assert.throws(()=>commitJournal(paid,claim))
 assert.throws(()=>commitJournal(paid,{...claim,revision:3}))
 assert.deepEqual(resume(resume(paid)),paid)
})
test('QA3 · reject rollback, mismatched campaign, old result and reordered events',()=>{
 for(const bad of [won,live,fresh,openJournal('B')])reject(paid,bad)
 for(const change of [x=>x.events.reverse(),x=>x.events[1].steps.reverse(),
  x=>x.events[1].steps[0].state.campaignId='B',x=>x.events[1].battleId='prev',
  x=>x.events[0].setup.bossId='corporate',x=>x.events[2].revision=0]){
  const x=json(paid)
  change(x)
  reject(fresh,x)
 }
 const other=begin(openJournal('B'))
 assert.throws(()=>commitJournal(other,win))
 assert.throws(()=>commitJournal(other,{...win,campaignId:'B'}))
})
test('QA3 · corrupt or incomplete records never erase healthy state',()=>{
 for(const bad of [null,{},[],true,undefined,{events:[]},'truncated'])reject(paid,bad)
 for(const change of [x=>delete x.ledger,x=>x.ledger.owned.push('hydra'),x=>x.challenges.completed.pop(),
  x=>x.challenges.claimed.push('hydra-defense'),x=>x.events[1].steps[0].heroes.team[0].hp=-1,
  x=>delete x.events[1].steps[0].heroes.team[0].shield,x=>x.version=2,x=>x.active=live.active]){
   const x=json(paid)
   change(x)
   reject(won,x)
   reject(fresh,x)
 }
})
test('QA3 · cancel locks attempt, new ID required, delayed result cannot close next attempt',()=>{
 const cancelled=commitJournal(live,event(live,'cancel',{battleId:live.active.battleId}))
 assert.throws(()=>begin(cancelled))
 const next=commitJournal(cancelled,event(cancelled,'begin',{setup:{...live.active,battleId:'again'}}))
 assert.throws(()=>commitJournal(next,{...win,revision:3}))
 assert.throws(()=>commitJournal(next,{...win,revision:3,battleId:'again'}))
 assert.deepEqual(resume(close(next)).ledger,won.ledger)
})
test('QA3 · full run, no boss eleven, return and independent new game',()=>{
 let j=fresh
 for(const boss of bossIds){
  assert.equal(nextBoss(j),boss)
  j=close(begin(j))
 }
 assert.equal(nextBoss(j),null)
 assert.equal(j.challenges.completed.length,30)
 assert.throws(()=>commitJournal(j,event(j,'begin',{setup:{...live.active,ledger:j.ledger,challenges:j.challenges,battleId:'11'}})))
 const back=resume(begin(j,'hydra',['corporate']))
 const end=resume(close(back))
 assert.deepEqual(end.ledger,j.ledger)
 assert.deepEqual(end.challenges,j.challenges)
 assert.equal(nextBoss(end),null)
 const other=openJournal('B')
 reject(other,end)
 assert.deepEqual(other.ledger.owned,[])
 assert.equal(nextBoss(other),'hydra')
})
test('QA3 · begin rejects unclaimed rule and a repeated activation report',()=>{
 assert.throws(()=>commitJournal(fresh,event(fresh,'begin',{setup:{...live.active,corporateRule:'bare'}})))
 const j=begin(close(begin(won)),'hydra',['keeper'])
 const e=finish(j)
 const b=e.steps[0]
 b.activations=Array(2).fill({id:'keeper',turn:1,energy:1})
 assert.throws(()=>commitJournal(j,e))
})
