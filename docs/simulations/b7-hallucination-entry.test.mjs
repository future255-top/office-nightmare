import test from 'node:test'
import assert from 'node:assert/strict'
import {hallucinationEntry} from './b7-hallucination-fixture.mjs'
import {prepareHallucination,startHallucination} from './b7-hallucination-entry.mjs'
import {auditorLog,finish} from './b7-auditor-log.mjs'
import {identify,intent} from './b4/hallucination.mjs'

const record=hallucinationEntry(),stop=prepareHallucination(record.auditor)
test('B7.8a · eighth victory, stable mirror and equipped cards',()=>{
 const {first,announcement:a,attempt,puzzle}=startHallucination(JSON.parse(JSON.stringify(record)))
 assert.equal(stop.teams.length,56)
 assert.deepEqual(first.heroes.hand,['a','r','u','Nox-2','Nox-1'])
 assert.deepEqual(first.heroes.pile,['A','Nox-0','d','v'])
 assert.deepEqual(first.opening.life,[25,27,32])
 assert.deepEqual([a.force,a.target,a.pending],[21,[2],true])
 assert.equal(attempt.economy.claims.at(-1).after,8)
 assert.deepEqual(puzzle.cards[2],{face:'Nox-1',owner:1,clock:0,reflection:59})
 for(const [mark,force] of [[[2],16],[[5],21],[[],21]]){
  const {hand,after}=identify(first.opening,mark)
  assert.deepEqual(hand.map(c=>c.key),first.heroes.hand)
  assert.equal(intent(after).force,force)
 }
})
test('B7.8a · preview and mirror are isolated from the team and deck',()=>{
 const {team,reward}=record,a=stop.start(team,reward)
 assert.deepEqual(a.plan,stop.preview(team,reward))
 a.puzzle.cards[0].face='fake'
 assert.equal(a.first.opening.openingHand[0].key,'a')
 assert.equal(stop.start(team,reward).puzzle.cards[0].face,'a')
 assert.deepEqual(stop.start([...team].reverse(),reward).announcement.target,[0])
})
test('B7.8a · no bonus for Nox, no fallen heroes or unearned skip',()=>{
 assert.throws(()=>stop.start(record.team,{kind:'II',key:'Nox-0'}))
 assert.throws(()=>stop.start(record.team,null))
 assert.throws(()=>stop.start(['aegis','ember','nox'],record.reward))
 assert.equal(stop.start(['chronos','nox','hex'],null).ticket.boss,9)
})
test('B7.8a · entry requires the winning record and rejects injected state',()=>{
 for(const auditor of [auditorLog(),finish(auditorLog(),'loss'),finish(auditorLog(),'draw')])
  assert.throws(()=>startHallucination({...record,auditor}))
 assert.throws(()=>startHallucination({...record,layout:0}))
 assert.throws(()=>startHallucination({...record,rules:'old'}))
})
