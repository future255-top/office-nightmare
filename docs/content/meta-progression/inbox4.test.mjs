import test from 'node:test'
import assert from 'node:assert/strict'
import {P,C,Inbox,rescuable,local,json} from './fixture4.mjs'
import {session,api,connect,options,through,keeperSub,advance,reward,play} from './helpers4.mjs'
import {memory} from './storage.mjs'
import {empty} from './campaign.mjs'
import {pack,unpack} from './transfer.mjs'
async function lock(root,team,inactive={}){
 const h=connect(memory(root),1)
 const p=await h.path(),preview=P.previewInbox(p,team,inactive)
 assert.ok(preview&&!('hand' in preview)&&!('rng' in preview))
 assert.equal(P.inboxEntry(p),null)
 const a={type:'inbox',team,inactive}
 const cmd=await h.act(a)
 const stored=await h.path()
 const before=P.inboxEntry(stored)
 assert.equal(stored.phase,'inboxOpening')
 assert.ok((await api.step(h.db,cmd,a)).duplicate)
 const live=local()
 assert.ok(P.writeSave(live,stored))
 assert.equal(P.confirmInbox(live,p,team,inactive),null)
 assert.deepEqual(P.inboxEntry(P.readSave(live)),before)
 const next=connect(memory(json(await h.db.read())),1)
 const s=await next.state()
 assert.equal(s.chapter,3)
 const {battle}=P.inboxEntry(await next.path())
 assert.deepEqual(P.inboxEntry(await next.path()),before)
 assert.deepEqual(battle.heroes.team.map(t=>t.id),team)
 assert.deepEqual(battle.heroes.team.map(t=>t.hp),team.map(t=>s.health[t].hp))
 assert.deepEqual(battle.deck.map(c=>c.id),team.flatMap(t=>s.equipped[t]))
 assert.ok(battle.deck.every(c=>s.owned[c.id].tier===c.tier))
 assert.deepEqual([battle.heroes.hand.length,battle.heroes.pile.length,battle.heroes.energy],[5,4,4])
 return {h,battle}
}
for(const [i,d] of C.contracts.entries())test('MP50 '+d+' all routes, living teams and gear',async()=>{
 let count=0
 for(const first of rescuable){
   const h=await through(i,first)
   const root=await h.db.read()
   const p=await h.path()
   for(const ids of P.inboxTeams(p)){
     const team=ids.toReversed()
     const inactive=team.includes('ember')?{ember:'h'}:{}
     const result=await lock(root,team,inactive)
     if(inactive.ember)assert.equal(result.battle.deck.find(c=>c.key==='C').tier,'II')
     if(count%10===0){
       const portable=unpack(empty(),pack(await result.h.db.read()),api.codecs)
       assert.deepEqual(P.inboxEntry(portable.slots[0].current.path4.idle).battle,result.battle)
     }
     count++
   }
 }
 assert.equal(count,70)
})
test('MP50 real bench injury after Hydra and a new casualty at Keeper',async()=>{
 const h=session(options(0))
 const sequence='g end a h d end !2 r end a u end end end g p end p end d end u p r v0 end w g end d end a u end u'
 await h.fight(sequence.split(' ').map(k=>play(k==='v0'?'v':k)))
 await h.until('prize1')
 await h.act(reward(1,'a',1))
 await h.act(advance)
 await h.fight(keeperSub)
 await h.until('prize2')
 await h.act(reward(2,'C',1))
 const p=await h.path(),health=Inbox.inboxHealth(p)
 assert.equal(health.aegis.wound,true)
 assert.equal(health.aegis.down,false)
 assert.equal(health.elixir.down,true)
 assert.equal(P.previewInbox(p,['chronos','aegis','elixir']),null)
 const teams=P.inboxTeams(p)
 assert.ok(teams.length>0&&teams.some(t=>t.includes('aegis')))
 for(const team of teams){
   assert.ok(!team.includes('elixir'))
   const {battle}=await lock(await h.db.read(),team)
   if(team.includes('aegis')){
     const hero=battle.heroes.team.find(x=>x.id==='aegis')
     assert.equal(hero.hp,health.aegis.hp)
     assert.equal(hero.max,36)
   }
 }
 console.log({injuredTeams:teams.length})
})
