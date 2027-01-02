import test from 'node:test'
import assert from 'node:assert/strict'
import {load} from './fixtures7.mjs'
const required=['meeting-settled','firewall-open','firewall-retry','firewall-prize','firewall-settled',
 'auditor-open','hex-objection','auditor-retry','auditor-settled','return-room2','replay-settled']
for(let i=0;i<3;i++)test('BD77 · paired committed checkpoints with and without speech, contract '+i,()=>{
 const {count,checks,traces,fights}=load('pair'+i),control=load('off'+i)
 assert.equal(count,control.length)
 assert.equal(checks,control.filter(c=>c.frame).length)
 assert.equal(checks,fights.reduce((s,f)=>s+f.log.length,0))
 for(const id of required)assert.ok(traces.some(t=>t.committed&&t.caseId===id),id)
 assert.equal(traces.filter(t=>!t.committed).length,4)
 for(const t of traces){
  assert.ok(t.routeId&&t.seed===47&&t.slot===null&&t.revision===null&&t.eventId===null)
  if(t.caseId.endsWith('-retry'))assert.equal(t.attempt,1)
  if(t.stage===9&&t.team)assert.ok(t.team.includes('hex'))
  if(t.caseId==='hex-objection')assert.ok(t.waived>0)
 }
 const settled=traces.filter(t=>t.caseId==='firewall-settled')
 assert.deepEqual(settled.map(t=>t.result),['chosen','restored'])
 assert.deepEqual(settled[0].claims,settled[1].claims)
 assert.equal(traces.filter(t=>t.caseId==='firewall-prize').length,1)
 const wins=traces.filter(t=>t.reserve)
 assert.equal(wins.length,2)
 assert.deepEqual(wins[0].reserve,wins[1].reserve)
 for(const stage of [8,9]){
  const find=(route,attempt=0)=>fights.find(f=>f.stage===stage&&f.route===route&&f.attempt===attempt)
  const first=find('straight'),again=find('restore'),loss=find('retry'+stage),next=find('retry'+stage,1)
  assert.equal(first.outcome,'win')
  assert.deepEqual(again.log.map(l=>l.move),first.log.map(l=>l.move))
  assert.equal(loss.outcome,'loss')
  assert.equal(loss.log.at(-1).lines.length,0)
  assert.notDeepEqual(next.team,loss.team)
  assert.equal(next.log[0].meaning,'retry')
  assert.ok(first.log.some(l=>l.lines.length))
  if(stage===9)assert.equal(next.log[0].event.objection,'unused')
 }
})
