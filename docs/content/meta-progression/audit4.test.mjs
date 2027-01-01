import test from 'node:test'
import assert from 'node:assert/strict'
import {recipes,card,difficulties} from './catalog.mjs'
import {P,C,K,Tutor} from './fixture4.mjs'
import {confirmedLiveFrame} from './.inputs/mp4/docs/content/combat-dialogues/events.mjs'
test('BD29 coverage probe for every internal recipe ID',()=>{
 const absent=[]
 for(const {id,cards} of recipes){
   const actors=cards.map(k=>card(k).heroId)
   const party=[...new Set([...actors,'aegis','chronos','ember'])].slice(0,3)
   const cfg={party,boss:'keeper',battleId:'case'}
   const before={team:party.map(id=>({id,hp:20,max:30,shield:0})),boss:120,maxBoss:136,ward:0}
   const frame=confirmedLiveFrame(cfg,{source:'commit',model:2,battleId:'case',turn:2,phase:1,seq:1,
     steps:[{confirmed:true,action:'card',actor:actors.at(-1),before,after:before,recipes:[id]}]})
   if(!frame.events.some(e=>['combo','triple','rewardCombo'].includes(e.type)))absent.push(id)
 }
 assert.deepEqual(absent,[])
})

test('current capabilities only',()=>{
 assert.deepEqual(C.contracts,difficulties)
 assert.deepEqual(K.contracts,difficulties)
 assert.equal(typeof Tutor.tick,'function')
 assert.equal(P.steps.at(-1),'inboxOpening')
 for(const d of C.contracts){
   const p=P.startCampaign(undefined,d)
   assert.ok(p.mastery&&p.edition==='D5'&&P.ready(p))
   assert.deepEqual(p.discoveries,[])
 }
})
