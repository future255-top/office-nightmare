import test from 'node:test'
import assert from 'node:assert/strict'
import {path as P,main} from './reference4.mjs'
import {phases7,stage7,scenes7} from './events7.mjs'
test('KS73 · actual sequence after ALL-07 through auditorDone',()=>{
 assert.deepEqual(P.steps.slice(P.steps.indexOf('meetingDone')+1),Object.keys(phases7))
 assert.deepEqual(Object.keys(phases7).map(stage7),[8,8,8,8,9,9,9])
 assert.equal(stage7('15'),null)
 assert.equal(scenes7.auditorOpening,'13a')
 assert.equal(typeof P.auditorNotice,'function')
})
import {settle7} from './join7.mjs'
import {route as rescues} from './rescues.mjs'
test('KS74 · closed reunion remains known after return, not on a new run',()=>{
 const rescued=rescues('elixir'),present=['chronos','aegis','ember',...rescued]
 const book={phase:'meetingDone',campaign:1,rescued,present,pending:[{id:'ALL-07'}],known:[],done:{},profile:{archive:['ALL-07'],read:[]}}
 const p={phase:book.phase,campaignNo:1,rescued,secondKitchen:{events:[['return']]}}
 const fake={ready:()=>true,auditorNotice:()=>({stage:9,required:'hex'})}
 const view=settle7(fake,p,book)
 assert.equal(view.book.pending.length,0)
 assert.match(view.notice,/Hex/)
 p.secondKitchen.events=[]
 assert.equal(settle7(fake,p,book).notice,null)
 assert.equal(book.pending.length,1)
})
