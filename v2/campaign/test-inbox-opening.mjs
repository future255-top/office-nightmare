import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts} from '../live/contracts.mjs'
import {through,memory} from './inbox-fixtures.mjs'
import {rescuable} from './catalog.mjs'
import {inboxHealth} from './inbox-opening.mjs'
import {initial} from '../../docs/simulations/b8-campaign/length.mjs'
import {inboxIntent} from '../../docs/simulations/b7-inbox.mjs'
import {aim} from '../../docs/simulations/b8-campaign/novice.mjs'
import {livePressure} from '../../docs/simulations/b8-campaign/personality.mjs'
import {intent} from '../../docs/simulations/b4/inbox.mjs'
const json=x=>JSON.parse(JSON.stringify(x))
function mix(n){
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return (n^(n>>>16))>>>0
}
for(const [i,name] of contracts.entries())test(name+' · seven routes and all ten teams reach a stable five-card opening',()=>{
 let count=0
 for(const first of rescuable){
  const done=through(i,first)
  const teams=p.inboxTeams(done)
  assert.equal(teams.length,10)
  assert.equal(p.inboxEntry(done),null)
  for(const ids of teams){
   const team=ids.toReversed()
   const db=memory(done),change=team.includes('ember')?{ember:'h'}:{}
   const info=p.previewInbox(done,team,change)
   assert.ok(!('pile' in info||'hand' in info||'rng' in info))
   assert.equal(info.active.length,9)
   const locked=p.confirmInbox(db,done,team,change)
   assert.ok(locked)
   const {battle,announcement}=p.inboxEntry(locked)
   const {heroes:h}=battle
   assert.equal(h.boss,[130,144,148][i])
   assert.equal(h.energy,4)
   assert.equal(announcement.force,[12,14,15][i])
   assert.equal(announcement.name,'Duplicitné správy')
   assert.equal(announcement.outgoingSpam,1)
   assert.deepEqual(h.team.map(t=>t.id),team)
   assert.deepEqual(h.team.map(t=>t.hp),info.life)
   assert.equal(h.hand.length,5)
   assert.equal(h.pile.length,4)
   assert.equal(new Set([...h.hand,...h.pile]).size,9)
   assert.deepEqual(battle.deck.map(c=>c.key),info.active.map(c=>c.key))
   if(change.ember)assert.equal(battle.deck.find(c=>c.key==='C').tier,'II')
   assert.deepEqual(p.inboxEntry(p.readSave(db)),{battle,announcement})
   assert.equal(p.confirmInbox(db,done,team,{}),null)
   assert.equal(p.writeSave(db,done),false)
   assert.equal(p.previewInbox(locked,team,{}),null)
   if(i===1){
    const seed=mix(47*65537+3*251)||1
    const base=initial({hp:inboxHealth(done),seed},3,team,battle.deck.map(({id,tier})=>({id,tier})))
    assert.deepEqual(h,base.heroes)
    assert.equal(battle.rng,base.rng)
    assert.deepEqual(battle.opening,base.opening)
    const raw=livePressure(3,base,inboxIntent(base),'')
    const to=aim(2,h.team,raw,{},mix(seed+1)/2**32)
    if(to!==null)base.redirect=to
    const plan=livePressure(3,base,inboxIntent(base),'')
    assert.deepEqual(announcement,plan)
   }
   count++
  }
 }
 assert.equal(count,70)
})
test('actual two casualties stay out, allies use the correct HP by permanent ID',()=>{
 const st=through(1,'Elixir',true)
 const teams=p.inboxTeams(st)
 assert.equal(teams.length,1)
 assert.deepEqual(teams[0].toSorted(),['aegis','chronos','oracle'])
 assert.equal(p.previewInbox(st,['elixir','ember','oracle']),null)
 assert.equal(p.previewInbox(st,teams[0],{ember:'h'}),null)
 const team=['oracle','aegis','chronos']
 const x=p.inboxEntry(p.confirmInbox(memory(st),st,team))
 assert.deepEqual(x.battle.heroes.team.map(t=>t.hp),[30,st.pool[0].hp,st.pool[1].hp])
})
test('primary failure, missing mirror, corrupted choices and legacy maximum',()=>{
 const st=through(2),team=['aegis','chronos','ember']
 const db=memory(st)
 db.fail.add(p.checkpoint)
 assert.equal(p.confirmInbox(db,st,team),null)
 assert.deepEqual(p.readSave(db),json(st))
 db.fail.clear()
 db.fail.add(p.checkpoint+':backup')
 const locked=p.confirmInbox(db,st,team,{ember:'h'})
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),json(locked))
 const invalid=json(locked)
 invalid.inbox.inactive.aegis='d'
 assert.equal(p.ready(invalid),false)
 assert.equal(p.inboxEntry(invalid),null)
 assert.throws(()=>intent(p.inboxEntry(locked).battle.opening))
})
