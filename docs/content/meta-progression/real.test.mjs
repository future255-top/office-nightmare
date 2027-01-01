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
