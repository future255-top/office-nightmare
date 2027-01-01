import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts} from '../live/contracts.mjs'
import {context,action,retryRun,outcome} from '../live/combat.mjs'
import {hydraSteps,keeperSteps} from '../live/replay.mjs'
import {rescuable} from './catalog.mjs'
const {checkpoint:main,safeCheckpoint:safe}=p,mirror=main+':backup'
const copy=x=>JSON.parse(JSON.stringify(x))
function memory(st){
 const slots=new Map(),fail=new Set()
 const store={slots,fail,getItem:k=>slots.get(k),setItem(k,v){
  if(fail.has(k))throw Error('storage full')
  slots.set(k,v)
 }}
 assert.ok(p.writeSave(store,st))
 return store
}
function step(st,key){
 const f=action(context(st.run),st.run.s,key)
 assert.ok(f)
 return p.saveTurn(st,{...st.run,s:f.after})
}
function prize(name='Pracovný deň',first='Elixir',edition='D5'){
 let st=p.next(p.next(p.choose(p.next(p.fresh(undefined,name,edition===false?undefined:edition)),first,47)))
 assert.equal(p.openingHand(st),null)
 for(const k of [...hydraSteps,'d']){
  if(st.phase!=='hydra')break
  st=step(st,k)
 }
 assert.equal(st.phase,'03b')
 while(st.phase!=='prize1')st=p.next(st)
 return st
}
function opening(st=prize()){
 const before=p.commitReward(st,1,{key:'a',kind:'II'})
 assert.equal(p.openingHand(before),null)
 return p.next(before)
}
for(const name of contracts)test(name+' · 108 reward/team routes × keep or any of five slots',()=>{
 let count=0
 for(const first of rescuable){
  const st=prize(name,first)
  for(const team of p.teams(st))for(const id of p.eligible(st,team))for(const offer of p.offers(st,team,id)){
   const replace=offer.kind==='NEW'?p.changeable(st,offer.key)[0].key:null
   const current=p.next(p.commitReward(st,team,{...offer,replace}))
   const {s}=current.run,{a}=context(current.run)
   const visible=s.hand.map((k,slot)=>({slot,key:a.active(k)}))
   assert.deepEqual(p.openingHand(current),visible)
   for(const slot of [null,0,1,2,3,4]){
    const store=memory(current)
    const next=p.confirmOpening(store,current,slot)
    assert.ok(next)
    const expected=copy(s)
    if(slot!==null){
     expected.pile.push(expected.hand[slot])
     expected.hand[slot]=expected.pile.shift()
    }
    assert.deepEqual(next.run.s,expected)
    assert.deepEqual(next.run.entry,expected)
    assert.deepEqual(next.claims,copy(current.claims))
    assert.deepEqual(p.readSave(store),next)
    assert.equal(p.openingHand(next),null)
    assert.equal(p.confirmOpening(store,current,2),null)
    assert.equal(p.writeSave(store,current),false)
    assert.deepEqual(p.openingHand(current),visible)
    count++
   }
  }
 }
 assert.equal(count,648)
})
test('invalid inputs, stale campaigns and failed primary reveal nothing',()=>{
 const st=opening(),store=memory(st),raw=new Map(store.slots)
 for(const index of [undefined,false,NaN,'2',-1,5,{},0.5])assert.equal(p.confirmOpening(store,st,index),null)
 assert.equal(p.confirmOpening(store,{...st,campaignNo:7},1),null)
 store.fail.add(main)
 assert.equal(p.confirmOpening(store,st,0),null)
 assert.deepEqual(store.slots,raw)
 assert.equal(p.openingHand(p.readSave(store)).length,5)
 assert.equal(p.openingHand(opening(prize('Pracovný deň','Elixir',false))),null)
})
test('mirror failure then primary corruption · safe entry is newer, including keep and slot zero',()=>{
 for(const slot of [0,null]){
  const st=opening(),store=memory(st)
  store.fail.add(mirror)
  let degraded=0
  const next=p.confirmOpening(store,st,slot,()=>degraded++)
  assert.equal(degraded,1)
  store.slots.delete(main)
  assert.deepEqual(p.readSave(store),next)
  store.slots.delete(mirror)
  assert.deepEqual(p.readSave(store),next)
  assert.equal(p.confirmOpening(store,st,2),null)
 }
})
test('playing or ending implicitly keeps the hand, safe reconstruction cannot reopen',()=>{
 const st=opening()
 for(const key of [st.run.s.hand[0],'end']){
  const store=memory(st),played=step(st,key)
  assert.equal(played.run.exchange,null)
  assert.ok(p.writeSave(store,played))
  assert.equal(p.confirmOpening(store,st,0),null)
  store.slots.delete(main);store.slots.delete(mirror)
  const restored=p.readSave(store)
  assert.deepEqual(restored.run.s,st.run.entry)
  assert.equal(p.openingHand(restored),null)
 }
})
test('draw restores the exchanged hand, a loss enables aid only, duplicate entry is invalid',()=>{
 const st=opening(),store=memory(st),chosen=p.confirmOpening(store,st,2)
 const bad=structuredClone(chosen)
 bad.run.entry.pile[0]=bad.run.entry.hand[0]
 assert.equal(p.ready(bad),false)
 const draw=p.saveTurn(chosen,{...chosen.run,s:{...chosen.run.s,life:[0,0,0],boss:0}})
 assert.deepEqual(draw.run,chosen.run)
 assert.equal(p.openingHand(draw),null)
 let loss=chosen
 for(let i=0;i<20&&outcome(loss.run.s)==='active';i++)loss=step(loss,'end')
 assert.equal(outcome(loss.run.s),'loss')
 const again=p.saveTurn(loss,retryRun(loss.run,loss.pool))
 assert.equal(again.run.attempt,1)
 assert.equal(p.openingHand(again),null)
 assert.ok(p.writeSave(store,again))
 assert.equal(p.writeSave(store,chosen),false)
 assert.equal(p.readSave(store).run.attempt,1)
})
test('play after exchange → both claims with reload after every action',()=>{
 for(const name of contracts){
  const before=opening(prize(name)),store=memory(before)
  let current=p.confirmOpening(store,before,0)
  const moves=name===contracts[0]?[...keeperSteps.slice(0,12),'u','p','end','a']:keeperSteps
  for(const key of moves){
   if(current.phase!=='keeper')break
   current=step(current,key)
   assert.ok(p.writeSave(store,current))
   current=p.readSave(store)
   assert.equal(current.run.exchange,0)
  }
  assert.equal(current.phase,'04b')
  while(current.phase!=='prize2')current=p.next(current)
  current=p.commitReward(current,1,{key:'u',kind:'II'})
  assert.equal(current.phase,'done')
  assert.ok(p.writeSave(store,current))
  assert.equal(p.readSave(store).claims.length,2)
 }
})
