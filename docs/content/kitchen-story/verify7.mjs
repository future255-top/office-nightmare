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
