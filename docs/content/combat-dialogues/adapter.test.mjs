import test from 'node:test'
import assert from 'node:assert/strict'
import {confirmedFrame,modelBoss} from './adapter.mjs'
const party=['aegis','ember','chronos'], config={boss:'kpi',party,battleId:'b'}
const state=(life,boss,ward=0)=>({team:party.map((id,i)=>({id,max:40,hp:life[i],shield:0})),boss,maxBoss:100,ward})
const step={confirmed:true,actor:'chronos',action:'card',before:state([12,10,9],50,4),after:state([12,10,9],20),recipes:[2,46]}
const p={source:'commit',model:11,battleId:'b',phase:2,turn:5,seq:4,steps:[step]}
const names=(q=p)=>confirmedFrame(config,q)?.events.map(e=>e.type)
test('BD11 · only committed D5 packets, swapped models and exact recipes',()=>{
 assert.equal(modelBoss(10),'archivist')
 for(const patch of [{source:'preview'},{source:'ai'},{model:10},{steps:[{...step,confirmed:false}]},{battleId:'old'}])
  assert.equal(names({...p,...patch}),undefined)
 for(const event of ['phase','break','heavy','combo','triple','turnaround','critical'])assert.ok(names().includes(event),event)
})
test('BD11 · group block, casualty, rescue, sole survivor, terminal results',()=>{
 const battle={...step,actor:null,forces:[10,5,0],blocked:[10,5,0]}
 const check=s=>names({...p,steps:[s]})
 assert.ok(check(battle).includes('blocked'))
 assert.ok(!check({...battle,blocked:[10,4,0]}).includes('blocked'))
 const last={...step,after:state([0,0,1],10),saved:'chronos'}
 assert.deepEqual(check(last).slice(1,5),['down','down','alone','saved'])
 assert.deepEqual(names({...p,outcome:'win',steps:[{...last,after:state([0,0,1],0)}]}),['defeated','narrow'])
 assert.deepEqual(names({...p,outcome:'loss',steps:[{...last,after:state([0,0,0],10)}]}),['loss'])
 assert.equal(names({...p,outcome:'win'}),undefined)
})
