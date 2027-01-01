import test from 'node:test'
import assert from 'node:assert/strict'
import {dialogueBridge} from './safe.mjs'
const party=['hex','aegis','chronos']
const cfg={campaignId:'c',battleId:'a',party,seed:1,boss:'auditor'}
const before={team:party.map(id=>({id,hp:20,max:30,shield:0})),boss:120,maxBoss:150,ward:0}
const packet={source:'commit',model:9,battleId:'a',turn:1,phase:1,seq:1,
 steps:[{confirmed:true,before,after:before,power:'hex'}]}
const view={battleId:'a',turn:1,phase:1,seq:1,party,alive:party,outcome:'active'}
const json=x=>JSON.parse(JSON.stringify(x))
function opened(lookup){
 const d=dialogueBridge(cfg,null,null,lookup)
 assert.equal(d.accept(packet),2)
 return d
}
test('BD17 · repeated JSON mid-exchange, same event, no repeated bubble',()=>{
 const d=opened()
 const first=d.next(view)
 const saved=json(d.save())
 const resumed=dialogueBridge(cfg,null,saved)
 assert.equal(resumed.accept(packet),0)
 assert.deepEqual(resumed.status(),{fault:null,muted:false,seq:1,pending:1})
 const second=resumed.next(view)
 assert.notEqual(first.speaker,second.speaker)
 assert.deepEqual(second,d.next(view))
 assert.equal(dialogueBridge(cfg,null,json(resumed.save())).next(view),null)
 assert.equal(resumed.accept({...packet,seq:2,turn:3}),0)
})
test('BD17 · invalid versions, IDs, cursor, log and roster fail closed',()=>{
 const raw=opened().save()
 for(const snapshot of [{version:'bd-sk-2'}, {...raw,ids:['unknown']},{...raw,cursor:-1},
   {...raw,run:null},{...raw,config:{...cfg,party:[...party].reverse()}}]){
  const d=dialogueBridge(cfg,null,json(snapshot))
  assert.equal(d.status().fault,'restore')
  assert.equal(d.save(),null)
  assert.equal(d.next(view),null)
  assert.equal(d.accept(packet),0)
 }
 assert.equal(dialogueBridge({...cfg,party:['nox','aegis','chronos']},null,raw).status().fault,'restore')
})
test('BD17 · missing content, broken provider, skip, mute, death, scene',()=>{
 for(const lookup of [()=>undefined,()=>({text:''}),()=>{throw Error('missing')}])
  assert.equal(opened(lookup).next(view),null)
 for(const change of [{scene:true},{alive:['chronos']},{outcome:'loss'},{turn:2},{seq:2},{party:[...party].reverse()}]){
  const d=opened()
  assert.equal(d.next({...view,...change}),null)
  assert.equal(d.next(view),null)
 }
 const d=opened()
 d.skip()
 assert.equal(d.next(view),null)
 d.setMuted(true)
 assert.equal(d.accept({...packet,turn:3,seq:2}),0)
 const r=dialogueBridge(cfg,null,json(d.save()))
 assert.equal(r.status().muted,true)
 r.setMuted(false)
 assert.equal(r.next(view),null)
})
test('BD17 · malformed or foreign input cannot stop the combat loop',()=>{
 const d=dialogueBridge(cfg)
 assert.equal(d.accept({...packet,source:'plan'}),0)
 assert.equal(d.accept({...packet,battleId:'previous'}),0)
 assert.equal(d.status().seq,0)
 let turns=0
 for(const value of [null,{...packet,steps:null},packet]){
  d.accept(value)
  turns++
 }
 assert.equal(turns,3)
 assert.equal(d.status().fault,'frame')
})
test('BD17 · reconstructed memory hint is not duplicated on resume',()=>{
 const c={...cfg,boss:'architect',attempt:2}
 const m={campaignId:'c',version:1,last:{boss:'architect',blocked:true,attempt:1,battleId:'old'}}
 const d=dialogueBridge(c,m)
 d.accept({...packet,model:15})
 const snapshot=json(d.save())
 const r=dialogueBridge(c,null,snapshot)
 assert.equal(r.status().fault,null)
 assert.deepEqual(r.next(view),d.next(view))
})
test('BD17 · lower sequence or corrupt continuation cannot overwrite prior text memory',()=>{
 const d=opened()
 const prior=d.memory()
 const saved=json(d.save())
 const resumed=dialogueBridge(cfg,prior,saved)
 const packet2={...packet,seq:2,turn:2}
 assert.equal(resumed.accept(packet2),0)
 assert.equal(resumed.accept(packet),0)
 assert.equal(resumed.status().seq,2)
 const next=dialogueBridge(cfg,prior,json(resumed.save()))
 assert.equal(next.accept({...packet,turn:4,seq:5}),0)
 assert.deepEqual(next.memory(),prior)
 assert.equal(next.save(),null)
 saved.run.engine.state.bossCount=100
 const invalid=dialogueBridge(cfg,prior,saved)
 assert.equal(invalid.save(),null)
 assert.deepEqual(invalid.memory(),prior)
})
test('BD17 · disabled at startup, later phase and actual death invalidate playback',()=>{
 const d=dialogueBridge(cfg)
 d.setMuted(true)
 assert.equal(d.accept(packet),0)
 d.setMuted(false)
 assert.equal(d.accept({...packet,seq:2,turn:2}),0)
 const r=opened()
 r.next(view)
 const after=json(before)
 after.team[0].hp=0
 const loss={...packet,seq:2,turn:2,phase:2,steps:[{confirmed:true,before,after}]}
 assert.equal(r.accept(loss),0)
 assert.equal(r.next(view),null)
 const w=dialogueBridge(cfg,null,json(r.save()))
 assert.equal(w.status().fault,null)
 assert.equal(w.next(view),null)
})
