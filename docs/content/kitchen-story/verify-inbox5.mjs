import test from 'node:test'
import assert from 'node:assert/strict'
import {path as p,api} from './reference4.mjs'
import {route,memory,winLines} from './route5.mjs'
import {inboxAdvice} from './inbox5.mjs'
import {confirmed} from './source5.mjs'
import {admit,journal} from './journal5.mjs'
test('KS51 · rozhodnutie pred prvou kartou, zvyšný spam, odmietnutie, incident a 3a',()=>{
 const {db,s}=route(1,'Elixir',()=>{},'inboxOpening')
 let a=s
 const seen=new Set()
 for(const move of winLines[1]){
  const frame=p.currentInbox(a),{status,tip}=inboxAdvice(frame)
  if(tip)seen.add(tip.id)
  if(tip?.id==='3a')assert.equal(status.open,false)
  if(status.open){
   for(const cards of [[],[frame.legal.discard.eligible[0]]]){
    const store=memory(a)
    const result=confirmed(api,store,a,()=>p.commitInbox(store,a,['discard',cards]))
    const v=inboxAdvice(p.currentInbox(p.readSave(store)))
    assert.equal(v.status.open,false)
    assert.equal(v.tip,null)
    assert.deepEqual(v,inboxAdvice(result.frame))
    assert.equal(p.commitInbox(store,result.p,['discard',[]]),null)
    if(tip.id==='duplicates')assert.equal(v.status.spam,status.spam-cards.length)
    if(tip.id==='incident'&&cards.length)assert.ok(Math.max(...v.status.forces)<Math.max(...status.forces))
   }
   const j=journal('known',{read:[tip.id]})
   admit(j,{phase:'inbox'},tip)
   assert.equal(j.pending.length,0)
  }
  a=p.commitInbox(db,a,move)
  if(status.open&&move[0]!=='end'&&a.phase==='inbox')assert.equal(inboxAdvice(p.currentInbox(a)).status.open,false)
 }
 assert.deepEqual([...seen].sort(),['3a','duplicates','flood','incident'])
})
