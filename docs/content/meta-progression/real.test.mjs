import test from 'node:test'
import assert from 'node:assert/strict'
import {empty,fresh,install,readSlot,v21Battle,v21Check} from './campaign.mjs'
const Path=await import('./.inputs/engine/v2/campaign/path.mjs')
const Combat=await import('./.inputs/engine/v2/live/combat.mjs')
const opening=()=>Path.next(Path.next(Path.choose(Path.next(Path.fresh()),'Elixir',77)))
function fromPath(p){
 const s=fresh('real','Pracovný deň',p.route.map(n=>n.toLowerCase()))
 s.team=Path.partyFor(p).map(n=>n.toLowerCase())
 s.battle=v21Battle(p,'initial')
 return s
}
const codecs={battle:v21Check(Path)}
test('MP14 · real v21 board, RNG, hand, card and next turn',()=>{
 const p=opening(),s=fromPath(p)
 const root=install(empty(),1,s,codecs)
 const b=JSON.parse(JSON.stringify(readSlot(root,1))).current.battle
 assert.ok(codecs.battle(b,s))
 const next=p=>{
   const ctx=Combat.context(p.run),x=p.run.s
   const k=x.hand.find(k=>Combat.usable(ctx,x,k))
   const a=Combat.action(ctx,x,k,0)
   assert.ok(a)
   return Combat.action(ctx,a.after,"end").after
 }
 assert.deepEqual(next(p),next(b.payload))
 b.rng++
 assert.ok(!codecs.battle(b,s))
})
import {memory} from './storage.mjs'
import {submit} from './autosave.mjs'
test('MP15 · v21 confirmed card, only one debit after lost acknowledgement',async()=>{
 const db=memory(install(empty(),1,fromPath(opening()),codecs))
 const c={slot:1,run:'real',id:'paid',kind:'card',expected:0,time:1,confirmed:true}
 let calls=0
 const play=state=>{
   const p=state.battle.payload,ctx=Combat.context(p.run),s=p.run.s
   const k=s.hand.find(k=>Combat.usable(ctx,s,k)&&['a','w','v','u','g'].includes(k))
   const {after}=Combat.action(ctx,s,k)
   assert.ok(after.e<s.e)
   state.battle=v21Battle(Path.saveTurn(p,{...p.run,s:after}),'initial')
   calls++
   return {state}
 }
 db.failOnce('after')
 await assert.rejects(submit(db,c,play,codecs),/FAULT_after/)
 assert.ok((await submit(db,c,play,codecs)).duplicate)
 assert.equal(calls,1)
})
import {inspectV21} from './legacy.mjs'
test('MP17 · original v21 primary, mirror, safe and unknown version',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
 const p=opening()
 assert.ok(Path.writeSave(storage,p))
 const original=JSON.stringify(p)
 for(const key of [Path.checkpoint,Path.checkpoint+':backup',Path.safeCheckpoint]){
   const before=[...map]
   const x=inspectV21(Path,storage)
   assert.equal(x.source.run.s.rng,p.run.s.rng)
   assert.equal(x.phase,'hydra')
   assert.deepEqual([...map],before)
   map.set(key,'broken')
 }
 assert.throws(()=>inspectV21(Path,storage))
 map.set(Path.checkpoint,original.replace('"v":21','"v":22'))
 assert.throws(()=>inspectV21(Path,storage))
})
