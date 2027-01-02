import {fair} from './fair.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
const t={turn:1,phase:1,id:'a',hp:[5,10,30],max:[30,30,30],out:[0,10,30],boss:35,
 targets:[0],loss:5,announcement:[1],finalTarget:[0],f:[9,0,0],blocked:0}
test('BD38 · adverse fixtures trigger warnings including hidden aim changes',()=>{
 const {alerts}=fair({actions:[{...t,noMove:true,aimMismatch:true},
  {...t,turn:2,afterBlock:true,redirected:true}]})
 for(const k of ['firstKO','noResponse','forced','weak','afterBlockKO','review','mismatch'])assert.ok(alerts[k],k)
 assert.ok(fair({actions:[{...t,mismatch:true}]}).alerts.mismatch)
})
test('BD38 · legal target change and weak sole survivor are separate cases',()=>{
 const x={...t,id:'3a',hp:[5,0,0]}
 const {alerts}=fair({actions:[x,x]})
 assert.ok(!alerts.weak&&!alerts.review&&!alerts.mismatch&&alerts.newTarget)
})
import {readFileSync} from 'node:fs'
test('BD38 · reconciliation and constructive first-turn alternatives',()=>{
 const r=JSON.parse(readFileSync(new URL('fairness-4.json',import.meta.url)))
 assert.equal(Object.keys(r.byBoss).length,15)
 for(const group of [r.byBoss,r.byMode])for(const k in r.all)if(k!=='outcome')
  assert.equal(Object.values(group).reduce((a,v)=>a+v[k],0),r.all[k],k)
 assert.equal(r.all.mismatch+r.all.forced+r.all.noResponse,0)
 assert.equal(r.openings.length,r.all.firstKO)
 assert.equal(r.openings.reduce((n,x)=>n+x.checks,0),48539)
 for(const x of r.openings){
  assert.ok(x.witness.out.every(h=>h>0))
  assert.ok(x.complete||x.best.loss===0)
 }
})
