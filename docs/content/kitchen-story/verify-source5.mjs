import test from 'node:test'
import assert from 'node:assert/strict'
import {api,path as p} from './reference4.mjs'
import {route} from './route5.mjs'
import {confirmed,stageOf} from './source5.mjs'
test('KS48 · živý vstup po avízo Inboxu a zamietnutie zápisu',()=>{
 assert.ok(p.steps.every(stageOf))
 const phases=new Set()
 const {db,s}=route(1,'Elixir',({event})=>phases.add(event.phase),'inboxOpening')
 assert.deepEqual([...phases],p.steps.slice(0,16))
 db.fail.add(p.checkpoint)
 assert.equal(confirmed(api,db,s,()=>p.commitInbox(db,s,['end'])),null)
 assert.equal(confirmed(api,db,s,()=>p.previewKitchenReturn(db)),null)
 assert.deepEqual(p.readSave(db),s)
})
