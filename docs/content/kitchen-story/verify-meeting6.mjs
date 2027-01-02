import test from 'node:test'
import assert from 'node:assert/strict'
import {stageOf,confirmed} from './source5.mjs'
import {api,path as p,contracts,main} from './reference4.mjs'
test('KS61 · boundary is Path, not the next movie',()=>{
 assert.deepEqual(p.steps.slice(-5).map(stageOf),[6,7,7,7,7])
 assert.equal(stageOf('12.1a'),0)
 for(const op of ['confirmMeeting','currentMeeting','meetingEntry','meetingClaim','meetingVictory','meetingRewards','commitMeetingReward','commitMeeting'])
  assert.equal(typeof p[op],'function')
})
