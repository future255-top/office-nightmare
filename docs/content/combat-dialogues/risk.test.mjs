import test from 'node:test'
import assert from 'node:assert/strict'
import {risks} from './risk.mjs'
test('BD24 · lone survivor is not focus, loss is not a limit',()=>{
 const t={id:'X',hp:[2,0,0],out:[1,0,0],targets:[0],max:[30,30,30],boss:70,blocked:4,loss:1,f:[5,0,0]}
 const r={actions:Array(10).fill(t),turns:10,outcome:'loss'}
 assert.equal(risks(r).focus,false)
 assert.equal(risks(r).loop,true)
 assert.equal(risks(r,r).repeat,true)
 assert.equal(risks(r,{...r,outcome:'limit'}).repeat,false)
 const a=r.actions.map(x=>({...x,hp:[2,20,20]}))
 assert.equal(risks({actions:a}).focus,true)
})
