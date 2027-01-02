import test from 'node:test'
import assert from 'node:assert/strict'
import {load,p,memory,firewallLines} from './fixtures7.mjs'
import {readBattle7} from './receipt7.mjs'
import {session7,connect7} from './session7.mjs'
const cfg={run:'test',slot:1,stage:8,seed:47}
const {opening:state,base:prior}=load('base0')[8],db=memory(state)
const input={source:'commit',stage:8,prior,state},r=readBattle7(p,db,input)
const m={...cfg,revision:1,eventId:'open',owner:'free',alive:firewallLines[0].team,index:0}
test('BD76 · KS owns scene, reward, pause, serious admission and unknown priority',()=>{
 for(const mask of [{scene:'12.1a'},{scene:'12.1b'},{scene:'13a'},{scene:'13b'},
   {reward:true},{mandatory:true},{confession:true},{paused:true},{owner:null},{owner:'KS'}]){
  const v=session7(cfg)
  assert.equal(v.accept(r,{...m,...mask}).count,0)
  assert.equal(v.next(m),null)
  assert.equal(v.accept(r,m),null)
 }
})
test('BD76 · slot, stale revision, duplicate command, invalidated host and interrupted offer',()=>{
 for(const changes of [{slot:2},{revision:0},{eventId:'other'},{paused:true},{scene:'13a'},{alive:m.alive.slice(1)}]){
  const v=session7(cfg)
  assert.equal(v.accept(r,m).count,1)
  const saved=JSON.parse(JSON.stringify(v.save()))
  assert.equal(v.accept(r,m),null)
  assert.equal(v.next({...m,...changes}),null)
  assert.equal(v.next(m),null)
  const loaded=session7({...cfg,current:m,saved})
  assert.equal(loaded.next(m),null)
  assert.equal(loaded.accept(r,m),null)
  assert.deepEqual(loaded.save(),saved)
  assert.equal(session7({...cfg,saved,current:{...m,revision:2}}).save(),null)
  assert.equal(session7({...cfg,slot:2,saved,current:m}).save(),null)
 }
 const v=session7(cfg)
 assert.equal(v.accept(r,m).count,1)
 assert.equal(v.next(m).speaker,'firewall')
 assert.equal(v.next(m),null)
 const move=firewallLines[0].line[0],q=p.commitFirewall(db,state,move)
 const second=readBattle7(p,db,{...input,prior:state,state:q,move})
 const w=session7({...cfg,saved:v.save(),current:m})
 const next={...m,revision:2,eventId:'second'}
 assert.equal(w.accept(second,m),null)
 assert.equal(w.accept(second,{...next,slot:2}),null)
 assert.ok(w.accept(second,next))
 assert.equal(w.accept(second,next),null)
})
test('BD76 · optional import, missing line, mute and tampered event fail silent',async()=>{
 assert.equal(await connect7(true,()=>import('./nonexistent-bd7.mjs'),cfg),null)
 assert.equal(await connect7(false,()=>assert.fail(),cfg),null)
 const v=session7({...cfg,lookup:()=>null})
 assert.equal(v.accept(r,m).count,0)
 assert.equal(v.next(m),null)
 assert.equal(session7({...cfg,lookup(){throw Error()}}).accept(r,m),null)
 const a=session7(cfg)
 assert.equal(a.accept(structuredClone(r),m),null)
 assert.equal(a.accept(r,m).count,1)
 a.setMuted(true)
 assert.equal(a.next(m),null)
 const b=session7(cfg)
 r.after.battle.heroes.boss++
 assert.equal(b.accept(r,m),null)
 r.after.battle.heroes.boss--
})
