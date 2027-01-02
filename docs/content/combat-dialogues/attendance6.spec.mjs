import test from 'node:test'
import assert from 'node:assert/strict'
import {position} from './position6.mjs'
test('BD59 · 7a actual chair, ordinary reply, reverse order and redirect',()=>{
 for(const [seq,reply,force] of [[['d','r'],'chronos',7],[['r','d'],null,26],[['d'],null,26]]){
  const {s,settle}=position(2,'7a',seq)
  s.opening.spoke=[0,1] // identical votes do not imply an ordinary card
  s.redirect=2
  const {a,facts,packet}=settle()
  assert.equal(a.announcement.force,force)
  assert.deepEqual(facts.find(x=>x.type==='chairOrder'),{type:'chairOrder',chair:'aegis',reply,target:'ember',redirected:true})
  assert.equal(packet.steps[0].cue,reply?'answer':undefined)
 }
})
test('BD59 · only living attendees, full shield and no strike on a burn kill',()=>{
 const {s,settle}=position(2,'')
 s.opening.life[2]=s.heroes.team[2].hp=0
 for(const k of ['hand','pile'])s.heroes[k]=s.heroes[k].filter(key=>s.deck.find(c=>c.key===key).owner!=='ember')
 s.opening.spoke=[0,1]
 s.heroes.team.forEach(h=>h.shield=50)
 const x=settle()
 assert.deepEqual(x.facts.find(f=>f.type==='attendance').present,['aegis','chronos'])
 assert.equal(x.packet.steps[0].cue,'floor')
 assert.ok(!x.facts.some(f=>f.type==='impact'))
 const y=position(2,'7a',['d','r'],1)
 y.s.heroes.fire=[4]
 const f=y.settle().facts
 assert.ok(f.some(t=>t.type==='win'))
 assert.ok(!f.some(t=>['response','impact','chairOrder'].includes(t.type)))
})
