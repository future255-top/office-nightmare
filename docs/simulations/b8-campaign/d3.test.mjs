import test from 'node:test'
import assert from 'node:assert/strict'
import {meetingCost} from './d3.mjs'
import {record,pair} from '../b7-mastery.mjs'
import {campaign} from './campaign15.mjs'
test('reaction takes immediate attack or recipe once, D2 still sees earlier cards',()=>{
 for(const [prev,expected] of [['a',1],['w',0],['g',0],['p',0],['Hex-1',0],['Nox-0',1],[null,0]]){
  for(const d3 of [false,true]){
   const deck=[{key:'h',branch:'B',d2:true,d3}],trace={fire:[],play:[]}
   const heroes={round:{played:{chronos:1,ember:1},master:{id:'h:B'}},fire:[5,5]}
   record(trace,{heroes,deck},'h',prev)
   assert.equal(trace.fire.length,d3?expected:1)
   pair(heroes,deck,['h','u'],trace)
   assert.deepEqual(heroes.fire,[5,5,5])
  }
 }
})
test('only unanswered Meeting targets pay, zeroes stay zero',()=>{
 const s={opening:{spoke:[0]}}
 const price=(name,forces,fields={},id)=>meetingCost(s,{name,forces,...fields},id).forces
 assert.deepEqual(price('Povinná účasť',[5,8,0]),[5,13,0])
 assert.deepEqual(price('Tichý súhlas',[14,0,0],{needed:1}),[20,0,0])
 assert.deepEqual(price('Tichý súhlas',[14,0,0],{needed:0}),[14,0,0])
 assert.deepEqual(price('Zamietnutá námietka',[0,19,0],{bonus:3}),[0,24,0])
 assert.deepEqual(price('7b',[3,9,0],{},'7b'),[3,13,0])
 assert.deepEqual(price('7a',[0,6,0],{},'7a'),[0,6,0])
})
test('campaign actually uses D3 seals and penalties and preserves stage 1 to 6',()=>{
 const run=d3=>campaign(1,'elixir',false,'none',.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,master:'mixed',relief:1,d2:true,d3}).rows
 const d=run(true),b=run(false)
 assert.deepEqual(d.filter(x=>x.stage<7),b.filter(x=>x.stage<7))
 assert.ok(d.some(x=>x.penalty>0))
 assert.ok(d.some(x=>x.seals>0&&x.broken<=x.seals))
})
import {latePressure} from './d3.mjs'
test('separate pilot begins at turn four of the last three fights',()=>{
 assert.deepEqual([12,13,14,15].map(i=>latePressure(i,4)),[0,1,1,2])
 assert.equal(latePressure(15,3),0)
})
