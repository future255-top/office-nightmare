import test from 'node:test'
import assert from 'node:assert/strict'
import {campaign} from './campaign15.mjs'
import {initialHealth} from '../b5/recovery.mjs'
import {initialBook} from './mastery.mjs'
import {restore,pressure,reserve} from './d2.mjs'
import {byId} from '../b2-cards.mjs'
import {record,pair} from '../b7-mastery.mjs'
test('bonus recovery caps, excludes fallen and covers bench',()=>{
 const hp=initialHealth(['elixir']),max=hp.aegis.hp
 hp.aegis.hp--;hp.ember.hp=1;hp.ember.down=true;hp.elixir.hp=2
 assert.equal(restore(hp),5)
 assert.deepEqual([hp.aegis.hp,hp.ember.hp,hp.elixir.hp],[max,1,6])
})
test('only three pressure changes',()=>{
 assert.deepEqual(Array.from({length:15},(_,i)=>i+1).filter(pressure),[7,10,13])
})
test('one distinct I to II per kitchen even without previous appearances',()=>{
 const b=initialBook(),team=['chronos','aegis','ember'],hp=initialHealth(['elixir'])
 assert.throws(()=>reserve(b,team,hp,{},1))
 for(const stage of [9,12]){
  b.stage=stage
  const r=reserve(b,team,hp,{},1)
  assert.equal(r.hero,'elixir')
  assert.equal(Object.keys(b.owned).filter(id=>byId.get(id).heroId==='elixir'&&b.owned[id].tier==='II').length,stage===9?1:2)
 }
})
for(const k of ['a','h'])test('alternate trigger and normal pair share a cap '+k,()=>{
 const deck=[{key:k,branch:'B',d2:true}],trace={fire:[],play:[]}
 const heroes={round:{played:{aegis:1},master:{id:k+':B'}},energy:0,fire:[]}
 record(trace,{heroes,deck},k)
 assert.equal(trace.fire.length,1)
 pair(heroes,deck,[k],trace)
 assert.equal(trace.fire.length,1)
})
test('D2 resolves former pilot failure and limits free rewards',()=>{
 const r=campaign(30005,'elixir',false,'hydra',.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,master:'mixed',relief:1,d2:true})
 assert.ok(r.won)
 assert.deepEqual(r.rows.filter(t=>t.free).map(t=>t.stage),[9,12])
 assert.ok(r.rows.every(t=>!t.free||t.win&&!t.team.includes(t.free.hero)))
 assert.equal(r.rows.filter(t=>'healed' in t).length,1)
})
