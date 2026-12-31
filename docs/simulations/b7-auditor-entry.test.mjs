import test from 'node:test'
import assert from 'node:assert/strict'
import {auditorEntry} from './b7-auditor-fixture.mjs'
import {prepareAuditor,startAuditor} from './b7-auditor-entry.mjs'
import {meetingLog,finish} from './b7-meeting-log.mjs'

const record=auditorEntry(),stop=prepareAuditor(record.meeting)
const load=x=>JSON.parse(JSON.stringify(x))
test('B7.7a · seventh victory, order, final rescue and clean inspection',()=>{
 const {first,announcement:a,attempt}=startAuditor(load(record))
 assert.equal(stop.teams.length,56)
 assert.deepEqual(first.heroes.hand,['a','Nox-1','Nox-0','Nox-2','r'])
 assert.deepEqual(first.heroes.pile,['u','d','g','v'])
 assert.deepEqual(first.opening.life,[30,27,32])
 assert.deepEqual([a.force,a.target,a.recent,a.findings],[16,[2],[],0])
 assert.equal(attempt.economy.claims.at(-1).after,7)
 assert.deepEqual(attempt.economy.wins.filter(w=>w.kitchen).map(w=>w.boss),[3,6])
})
test('B7.7a · swap retains the same physical position and preview is isolated',()=>{
 const {team}=record,reward={kind:'NEW',key:'A',replace:'v'}
 const p=stop.preview(team,reward),a=stop.start(team,reward)
 assert.deepEqual(a.plan,p)
 assert.deepEqual(a.first.heroes.pile,['u','d','g','A'])
 a.first.opening.recent.push('d')
 assert.deepEqual(stop.start(team,reward).first.opening.recent,[])
 assert.equal(stop.start([...team].reverse(),reward).announcement.target[0],0)
})
test('B7.7a · no bonus for Nox, no fallen heroes or unearned skip',()=>{
 assert.throws(()=>stop.start(record.team,{kind:'II',key:'Nox-0'}))
 assert.throws(()=>stop.start(record.team,null))
 assert.throws(()=>stop.start(['aegis','volt','nox'],record.reward))
 const team=['chronos','nox','ember']
 assert.deepEqual(stop.rewards(team),[])
 assert.equal(stop.start(team,null).ticket.boss,8)
})
test('B7.7a · entry requires the winning record and rejects injected state',()=>{
 for(const meeting of [meetingLog(),finish(meetingLog(),'loss'),finish(meetingLog(),'draw')])
  assert.throws(()=>startAuditor({...record,meeting}))
 assert.throws(()=>startAuditor({...record,recent:[]}))
 assert.throws(()=>startAuditor({...record,rules:'old'}))
})
