import test from 'node:test'
import assert from 'node:assert/strict'
import {journal,begin,nextText,respond} from './journal5.mjs'
import {storyAt} from './story5.mjs'
import {enterRoom,menu,inspectRoom} from './room5.mjs'
import {route} from './route5.mjs'
import {path as p} from './reference4.mjs'
test('KS52 · free3, prístup a IN-1 s alternatívnou záchranou',()=>{
 let j=journal('ks')
 const {db,s}=route(0,'Nox',x=>{
  j=begin(j,x.seq,x.event)
  storyAt(j,x);enterRoom(j,x,p)
  if(x.event.visit)assert.equal(menu(j),null)
  while(nextText(j))j=respond(j,nextText(j).status==='available'?'offer':'skip')
 },'room')
 assert.deepEqual(j.known.slice(-3),['FREE-oracle','TO-C2-1','IN-1'])
 const v=menu(j)
 assert.equal(v.talks.length,18)
 assert.equal(v.personal.length,6)
 assert.equal(v.trace.length,3)
 assert.deepEqual(v.fighting,[])
 assert.ok(v.talks.every(t=>v.people.includes(t.speaker)))
 const changed=p.commitKitchen(db,s,['contract','Nadčasy'])
 assert.equal(inspectRoom(p,changed).contract,'Nadčasy')
 const team=p.kitchenTeams(changed).at(-1)
 const chosen=p.commitKitchen(db,changed,['team',team,{}])
 assert.deepEqual(inspectRoom(p,chosen).selected,team)
 assert.equal(inspectRoom(p,p.confirmDashboard(db,chosen)),null)
})
