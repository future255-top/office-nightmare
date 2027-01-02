import test from 'node:test'
import assert from 'node:assert/strict'
import {P,through,contracts,buffer,starters,winLines,deps} from './sources5.mjs'
import {opening4} from './opening4.mjs'
for(const [i,d] of contracts.entries())test('MP53 original boundary '+d,()=>{
 const p=through(i),db=buffer(p),start=P.confirmInbox(db,p,starters)
 assert.equal(start.run.seed,47)
 assert.equal(start.route[0],'Elixir')
 assert.equal(start.difficulty,d)
 assert.equal(start.phase,'inboxOpening')
 assert.equal(P.previewKitchenReturn(db),null)
 const step=P.commitInbox(db,start,winLines[i][0])
 assert.equal(step.phase,'inbox')
 assert.equal(P.writeSave(db,start),false)
 assert.throws(()=>opening4(deps).transition(start,{type:'move',move:winLines[i][0]}))
})
