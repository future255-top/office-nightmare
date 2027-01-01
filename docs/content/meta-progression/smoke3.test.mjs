import test from 'node:test'
import assert from 'node:assert/strict'
import {P,C,K,S,BD,D5,tips,sizes} from './fixture3.mjs'
import {empty} from './campaign.mjs'
import {archive} from './archive.mjs'
import {documents} from './documents.mjs'
import {challenges} from './challenges.mjs'
import {achievements} from './achievements.mjs'
test('pinned systems and independent loading history',()=>{
 for(const name of C.contracts)assert.ok(P.fresh(undefined,name))
 assert.ok(K.create('test',C.contracts[1]))
 assert.ok(S.current(S.startStory('test','elixir')))
 assert.equal(typeof BD.dialogueBridge,'function')
 assert.equal(typeof D5.temporary,'function')
 const r=empty()
 assert.equal(r.format,'ON/1')
 assert.equal(archive(r.profile),null)
 assert.deepEqual([achievements.length,documents.length,challenges.length,...sizes],[60,15,40,100,100])
 const a=tips({wins:0},undefined,()=>0)
 const b=tips({wins:0},structuredClone(a.history),()=>0)
 for(let i=0;i<2;i++)assert.notEqual(a.texts[i],b.texts[i])
})
