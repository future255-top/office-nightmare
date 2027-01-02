import test from 'node:test'
import assert from 'node:assert/strict'
import {journal,begin,nextText,respond} from './journal5.mjs'
import {storyAt} from './story5.mjs'
import {enterRoom,menu,reunionReady,absent} from './room5.mjs'
import {route} from './route5.mjs'
import {confirmed} from './source5.mjs'
import {path as p,api,rescuable} from './reference4.mjs'
test('KS56 · reálny vstup B06, IN-2 a deväť dostupných postáv',()=>{
 let j=journal('ks')
 const observe=x=>{
  j=begin(j,x.seq,x.event)
  storyAt(j,x);enterRoom(j,x,p)
  while(nextText(j))j=respond(j,nextText(j).status==='available'?'offer':'next')
 }
 const {db,s,seq}=route(1,'Elixir',observe)
 const x=confirmed(api,db,s,()=>p.commitKitchen(db,s,['enter']))
 observe({...x,seq:seq+1})
 const v=menu(j)
 assert.deepEqual(j.known.slice(-3),['FREE-nexus','TO-C2-2','IN-2'])
 assert.equal(v.talks.length,27)
 assert.equal(v.personal.length,9)
 assert.deepEqual(v.fighting,[])
 assert.equal(p.kitchenTeams(x.p).length,84)
 assert.deepEqual(absent(x.event.rescued),['nox'])
 assert.equal(p.previewKitchenReturn(db),null)
 assert.equal(p.commitKitchen(db,x.p,['enter']),null)
 assert.equal(x.p.claims.length,4)
 assert.ok(!reunionReady([...x.event.rescued,'nexus']))
})
test('KS56 · sedem poradí podľa enginu a model ALL-07 za hranicou B06',()=>{
 for(const first of rescuable){
  const ids=p.sequence(first).map(x=>x.toLowerCase())
  const six=ids.slice(0,6)
  assert.deepEqual(absent(six),[first==='Nox'?'nexus':'nox'])
  assert.ok(!reunionReady(six.concat(six[0])))
  assert.ok(reunionReady(ids))
 }
})
