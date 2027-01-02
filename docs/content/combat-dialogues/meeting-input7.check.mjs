import test from 'node:test'
import assert from 'node:assert/strict'
import {p,memory,load,meetingLines} from './fixtures7.mjs'
import {meetingInput7} from './meeting-input7.mjs'
import {config5,project5} from './encounter5.mjs'
test('BD69 · standalone reward and restore never masquerade as an attack',()=>{
 const {opening,win,pick,done}=load('base0')[7]
 assert.equal(meetingInput7(p,win,done,['commitMeetingReward',pick]),null)
 assert.equal(meetingInput7(p,done,done,['restore']),null)
 assert.equal(meetingInput7(p,done,done,['commitMeeting',meetingLines[0].line.at(-1)]),null)
 const db=memory(done),returned=p.confirmKitchenReturn(db,p.previewKitchenReturn(db),true)
 const restart=p.confirmMeeting(db,returned)
 const r=meetingInput7(p,returned,restart,['confirmMeeting'])
 assert.ok(r)
 assert.notEqual(config5(r,{run:'case'}).battleId,config5(meetingInput7(p,load('base0')[7].base,opening,['confirmMeeting']),{run:'case'}).battleId)
 const line=meetingLines[0].line
 const prior={...restart,phase:'meeting',meetingLog:{v:1,events:line.slice(0,-1)}}
 const last=line.at(-1),frame=p.currentMeeting(prior)
 prior.discoveries=[...new Set([...prior.discoveries,...frame.found])]
 const finish=p.commitMeeting(memory(prior),prior,last)
 assert.equal(finish.phase,'meetingDone')
 assert.deepEqual(finish.claims,done.claims)
 const end=meetingInput7(p,prior,finish,['commitMeeting',last])
 assert.equal(end.after.battle.outcome,'win')
 assert.ok(project5(config5(r,{run:'case'}),end).facts.some(f=>f.type==='win'))
 assert.equal(meetingInput7(p,prior,finish,['commitMeetingReward',pick]),null)
})
test('BD69 · pinned host branches, post-commit observer and native support counted separately',()=>{
 for(let i=0;i<3;i++){
  const result=load('joint'+i)
  assert.equal(result.phase,'meetingDone')
  assert.equal(result.observed,meetingLines[i].line.length+1)
  assert.ok(result.spoken>0&&result.early>0)
  assert.ok(result.native>=0&&result.native<=result.observed)
 }
})
