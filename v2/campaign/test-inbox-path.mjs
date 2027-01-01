import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts,contract} from '../live/contracts.mjs'
import {rescuable} from './catalog.mjs'
import {memory,through,starters,winLines} from './inbox-fixtures.mjs'
import {replayInbox} from '../live/inbox-combat.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
const json=x=>JSON.parse(JSON.stringify(x))
function setup(i,first){
 const done=through(i,first),db=memory(done)
 const start=p.confirmInbox(db,done,starters)
 return {start,done,db}
}
function play(db,s,line){
 for(const move of line){
  const next=p.commitInbox(db,s,move)
  assert.ok(next,JSON.stringify(move))
  assert.deepEqual(p.readSave(db),json(next))
  s=next
 }
 return s
}
function lose(db,s){
 for(let i=0;i<20&&p.currentInbox(s).battle.outcome==='active';i++)s=play(db,s,[['end']])
 assert.equal(p.currentInbox(s).battle.outcome,'loss')
 return s
}
for(const [i,name] of contracts.entries()){
 test(name+' · victory through the third rescue on all seven routes, one settlement',()=>{
  for(const first of rescuable){
   const {db,start,done}=setup(i,first)
   const s=play(db,start,winLines[i]),frame=p.currentInbox(s)
   assert.equal(s.phase,'free3')
   assert.equal(frame.battle.outcome,'win')
   assert.deepEqual(s.rescued,s.route.slice(0,3))
   assert.equal(s.pool.length,6)
   assert.deepEqual(s.keeperPool,done.pool)
   assert.deepEqual(s.claims,json(done.claims))
   assert.deepEqual(s.run,json(done.run))
   const win=p.inboxVictory(s)
   assert.equal(win.hero,s.route[2])
   assert.equal(win.book.stage,3)
   assert.equal(win.book.pending,null)
   for(const id of starters)assert.equal(win.book.wins[id],3)
   for(const [j,t] of frame.battle.heroes.team.entries()){
    const hero=s.pool[j]
    assert.equal(hero.wound,!t.hp)
    assert.equal(hero.hp,Math.min(hero.max,Math.ceil((hero.max+t.hp)/2)+(t.hp?contract(name).regen:0)))
   }
   assert.equal(p.commitInbox(db,s,['end']),null)
   assert.equal(p.commitInbox(db,s,['retry',starters,{},'hp']),null)
   assert.equal(p.writeSave(db,start),false)
   assert.deepEqual(p.readSave(db),s)
   const broken=json(s)
   broken.pool[0].hp++
   assert.equal(p.ready(broken),false)
   broken.pool=s.pool
   broken.inboxLog.events.pop()
   assert.equal(p.ready(broken),false)
  }
 })
 test(name+' · loss, new lineup, optional assistance, no stacking or unpaid hand',()=>{
  const {db,start}=setup(i)
  assert.equal(p.retryOptions(start),null)
  assert.equal(p.commitInbox(db,start,['retry',starters,{},'energy']),null)
  const lost=lose(db,start),team=['elixir','aegis','chronos']
  assert.equal(p.retryOptions(lost).length,10)
  const preview=p.retryOptions(lost,team)
  assert.equal(preview.active.length,9)
  assert.ok(!('pile' in preview||'hand' in preview))
  for(const invalid of ['card',['card','h'],['hp','energy'],'extra',null]){
   assert.equal(p.commitInbox(db,lost,['retry',team,{},invalid]),null)
  }
  for(const help of ['hp','energy',['card','u'],'none']){
   const copy=memory(lost)
   const next=play(copy,lost,[['retry',team,{},help]])
   assert.equal(p.writeSave(copy,lost),false)
   assert.equal(p.commitInbox(copy,lost,['end']),null)
   const frame=p.currentInbox(next),h=frame.battle.heroes
   assert.equal(frame.attempt,1)
   assert.deepEqual(h.team.map(t=>t.id),team)
   assert.deepEqual(next.pool,start.pool)
   assert.equal(h.energy,help==='energy'?5:4)
   assert.deepEqual(h.team.map(t=>t.hp),preview.life.map((hp,j)=>Math.min(h.team[j].max,hp+(help==='hp'?contract(name).aid:0))))
   assert.equal(h.hand.length,5)
   assert.equal(new Set([...h.hand,...h.pile]).size,9)
   if(Array.isArray(help))assert.ok(h.hand.includes('u'))
   const after=play(copy,next,[['end']])
   assert.equal(p.currentInbox(after).battle.heroes.energy,help==='energy'?5:4)
   const third=play(copy,after,[['end']])
   assert.equal(p.currentInbox(third).battle.heroes.energy,4)
   const again=play(copy,lose(copy,third),[['retry',team,{},'none']])
   assert.equal(p.currentInbox(again).attempt,2)
   assert.equal(p.currentInbox(again).battle.heroes.energy,4)
   assert.deepEqual(p.currentInbox(again).battle.heroes.team.map(t=>t.hp),preview.life)
  }
 })
}
test('real draw on the last reflection keeps the same deal, attempts and discoveries',()=>{
 const {db,start}=setup(0)
 const line=[["v",0],["a"],["h"],["end"],["p"],["d"],["a"],["r"],["end"],["v",0],["h"],["end"],["a"],["p"],["d"],["r"],["u"],["end"],["v",0],["h"],["end"],["p"],["u"],["d"],["end"],["v",0],["a"],["r"],["h"],["end"],["!0"],["d"],["end"]]
 const before=p.currentInbox(start)
 const final=replayInbox(before.battle,start.difficulty,fightSeed(47,3),line)
 assert.equal(final.battle.outcome,'draw')
 assert.ok(final.last.result.reflected)
 const s=play(db,start,line),frame=p.currentInbox(s)
 assert.deepEqual(frame.battle,before.battle)
 assert.equal(frame.attempt,0)
 assert.deepEqual(s.rescued,start.rescued)
 assert.deepEqual(s.inboxLog.events.at(-1),['draw'])
 assert.ok(final.found.every(id=>s.discoveries.includes(id)))
 assert.equal(p.commitInbox(db,s,['draw']),null)
 assert.equal(p.commitInbox(db,s,['retry',starters,{},'energy']),null)
 assert.equal(p.ready({...s,inboxLog:{v:1,events:line}}),false)
})
test('write failure at the final decision, stale callbacks, mirror failure, missing primary and corrupted history',()=>{
 const {db,start}=setup(1)
 const line=winLines[1],s=play(db,start,line.slice(0,-1))
 const last=line.at(-1),before=[...db.slots]
 db.fail.add(p.checkpoint)
 assert.equal(p.commitInbox(db,s,last),null)
 assert.deepEqual([...db.slots],before)
 db.fail.clear()
 db.fail.add(p.checkpoint+':backup')
 let warnings=0
 const win=p.commitInbox(db,s,last,()=>warnings++)
 assert.equal(warnings,1)
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),win)
 assert.equal(p.commitInbox(db,s,last),null)
 const forged=json(win)
 forged.inboxLog.events[0]=['unknown']
 db.setItem(p.checkpoint,JSON.stringify(forged))
 assert.deepEqual(p.readSave(db),win)
 assert.equal(p.writeSave(db,forged),false)
})
test('discard is locked on reload, same-phase recovery prefers the newer safe position',()=>{
 const {db,start}=setup(1)
 const s=play(db,start,[['end']]),key=p.currentInbox(s).legal.discard.eligible[0]
 db.fail.add(p.checkpoint+':backup')
 const cut=play(db,s,[['discard',[key]]])
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),cut)
 assert.equal(p.writeSave(db,s),false)
 assert.equal(p.commitInbox(db,cut,['discard',[]]),null)
 assert.equal(p.currentInbox(cut).legal.discard,null)
 assert.equal(p.currentInbox(cut).battle.heroes.hand.includes(key),false)
})
test('a different winning party gets the third victory after a loss',()=>{
 const {db,start}=setup(0)
 const lost=lose(db,start),team=['aegis','chronos','elixir']
 const moves=[['retry',team,{},'energy'],['u'],['x'],['d'],['end'],['g'],['!1'],['a'],['end'],
  ['x'],['u'],['end'],['a'],['x'],['v',0],['end'],['u'],['a'],['d'],['end'],['x'],['t',0],['end'],['a'],['u']]
 const won=play(db,lost,moves)
 const result=p.inboxVictory(won)
 assert.deepEqual(result.team,team)
 assert.equal(result.book.wins.elixir,1)
 assert.equal(result.book.wins.ember,2)
 assert.equal(result.book.wins.aegis,3)
 assert.deepEqual(won.pool[2],start.pool[2])
 assert.deepEqual(won.claims,start.claims)
})
