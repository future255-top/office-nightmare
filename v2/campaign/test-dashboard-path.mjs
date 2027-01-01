import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts,contract} from '../live/contracts.mjs'
import {replayDashboard} from '../live/dashboard-combat.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
import {rescuable} from './catalog.mjs'
import {starters,memory} from './inbox-fixtures.mjs'
import {arrive,simulateDashboard} from './dashboard-fixtures.mjs'
import {poolIds} from './opening-rewards.mjs'

const copy=structuredClone
function play(db,s,line){
 for(const move of line){
  const next=p.commitDashboard(db,s,move)
  assert.ok(next,JSON.stringify(move))
  assert.deepEqual(p.readSave(db),next)
  s=next
 }
 return s
}
function lose(db,s){
 for(let i=0;i<30&&p.currentDashboard(s).battle.outcome==='active';i++)s=play(db,s,[['end']])
 assert.equal(p.currentDashboard(s).battle.outcome,'loss')
 return s
}
for(const [i,name] of contracts.entries()){
 test(name+' · victory through rescue four, all seven routes, resume after each decision',()=>{
  let line
  for(const first of rescuable){
   const start=arrive(i,first)
   const {db,locked}=start
   line??=simulateDashboard(start).line
   const s=play(db,locked,line)
   assert.equal(s.phase,'free4')
   const win=p.dashboardVictory(s),frame=p.currentDashboard(s)
   assert.equal(frame.battle.outcome,'win')
   assert.equal(win.book.stage,4)
   assert.deepEqual(win.book.pending,starters)
   assert.equal(win.hero,s.route[3])
   assert.equal(win.book.wins[win.hero.toLowerCase()],0)
   assert.deepEqual(s.rescued,s.route.slice(0,4))
   assert.equal(s.pool.length,7)
   assert.deepEqual(s.pool.slice(3,6),locked.pool.slice(3))
   assert.equal(s.pool[6].hp,s.pool[6].max)
   for(const [j,t] of frame.battle.heroes.team.entries()){
    const hero=s.pool[j]
    assert.equal(win.book.wins[t.id],4)
    assert.equal(hero.wound,!t.hp)
    assert.equal(hero.hp,Math.min(hero.max,Math.ceil((hero.max+t.hp)/2)+(t.hp?contract(name).regen:0)))
   }
   for(const key of ['claims','run','kitchen','inboxLog','keeperPool'])assert.deepEqual(s[key],locked[key])
   assert.equal(p.commitDashboard(db,s,['end']),null)
   assert.equal(p.writeSave(db,locked),false)
   assert.deepEqual(p.readSave(db),s)
   const forged=copy(s)
   forged.pool[0].hp++
   assert.equal(p.ready(forged),false)
   forged.pool=s.pool
   forged.dashboardLog.events.pop()
   assert.equal(p.ready(forged),false)
  }
 })
 test(name+' · retry requires a loss, fresh deal, team and only one choice of aid',()=>{
  const {db,locked}=arrive(i)
  assert.equal(p.dashboardRetryOptions(locked),null)
  assert.equal(p.commitDashboard(db,locked,['retry',starters,{},'energy']),null)
  const lost=lose(db,locked),team=['elixir','aegis','chronos']
  assert.deepEqual(lost.pool,locked.pool)
  assert.deepEqual(lost.rescued,locked.rescued)
  assert.equal(p.dashboardVictory(lost),null)
  assert.equal(p.dashboardRetryOptions(lost).length,20)
  const preview=p.dashboardRetryOptions(lost,team)
  assert.equal(preview.active.length,9)
  assert.deepEqual(preview.help,['none','energy',...preview.active.map(c=>['card',c.key])])
  assert.ok(!('pile' in preview||'hand' in preview))
  assert.equal(p.dashboardRetryOptions(lost,team,{ember:'h'}),null)
  assert.equal(p.dashboardRetryOptions(lost,['aegis','aegis','chronos']),null)
  assert.equal(p.dashboardRetryOptions(lost,['aurora','aegis','chronos']),null)
  for(const help of ['hp','card',['card','h'],['hp','energy'],'extra',null])
   assert.equal(p.commitDashboard(db,lost,['retry',team,{},help]),null)
  for(const help of ['energy',['card','x'],'none']){
   const branch=memory(lost)
   const s=play(branch,lost,[['retry',team,{},help]])
   assert.equal(p.commitDashboard(branch,lost,['retry',starters,{},'energy']),null)
   assert.equal(p.writeSave(branch,lost),false)
   const tampered=copy(s)
   tampered.dashboardLog.events.at(-1)[3]='hp'
   assert.equal(p.ready(tampered),false)
   const frame=p.currentDashboard(s),h=frame.battle.heroes
   assert.equal(frame.attempt,1)
   assert.deepEqual(h.team.map(t=>t.id),team)
   assert.deepEqual(h.team.map(t=>t.hp),team.map(id=>locked.pool[poolIds(locked).indexOf(id)].max))
   assert.equal(h.hand.length,5)
   assert.equal(new Set([...h.hand,...h.pile]).size,9)
   if(Array.isArray(help))assert.ok(h.hand.includes('x'))
   assert.equal(h.energy,help==='energy'?6:5)
   const two=play(branch,s,[['end']])
   assert.equal(p.currentDashboard(two).battle.heroes.energy,help==='energy'?6:5)
   const three=play(branch,two,[['end']])
   assert.equal(p.currentDashboard(three).battle.heroes.energy,5)
  }
 })
}
test('real draw by reflection restarts the same attempt, without rescue or support',()=>{
 const start=arrive(1),{db,locked}=start
 const line=[["d","filter"],["a","filter"],["v",0],["h"],["end"],["u","dax"],["r"],["d","boss"],["p","boss"],["end"],["h"],["v",0],["a","boss"],["end"],["p","boss"],["d","boss"],["u","boss"],["r"],["h"],["end"],["w"],["a","boss"],["u","boss"],["end"],["h"],["p","boss"],["d","boss"],["r"],["end"],["v",0],["u","boss"],["a","boss"],["end"],["d","boss"],["h"],["r"],["p","boss"],["end"],["p","boss"],["d","boss"],["g"],["end"],["!0"],["d","boss"],["g"],["end"]]
 const before=p.currentDashboard(locked)
 const final=replayDashboard(before.battle,start.difficulty,start.seed,line)
 assert.equal(final.battle.outcome,'draw')
 assert.ok(final.last.result.reflected)
 const s=play(db,locked,line),frame=p.currentDashboard(s)
 assert.deepEqual(frame.battle,before.battle)
 assert.equal(frame.attempt,0)
 assert.deepEqual(s.rescued,locked.rescued)
 assert.deepEqual(s.dashboardLog.events.at(-1),['draw'])
 assert.ok(final.found.every(id=>s.discoveries.includes(id)))
 assert.equal(p.commitDashboard(db,s,['draw']),null)
 assert.equal(p.commitDashboard(db,s,['retry',starters,{},'energy']),null)
 assert.equal(p.ready({...s,dashboardLog:{v:1,events:line}}),false)
})
test('unpaid win, stale callbacks, mirror failure, corrupted primary and missing backups',()=>{
 const start=arrive(1),{db,locked}=start
 const {line}=simulateDashboard(start)
 const s=play(db,locked,line.slice(0,-1)),last=line.at(-1),before=[...db.slots]
 db.fail.add(p.checkpoint)
 assert.equal(p.commitDashboard(db,s,last),null)
 assert.deepEqual([...db.slots],before)
 db.fail.clear()
 db.fail.add(p.checkpoint+':backup')
 let warnings=0
 const win=p.commitDashboard(db,s,last,()=>warnings++)
 assert.equal(warnings,1)
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),win)
 assert.equal(p.commitDashboard(db,s,last),null)
 const forged=copy(win)
 forged.dashboardLog.events[0]=['unknown']
 db.setItem(p.checkpoint,JSON.stringify(forged))
 assert.deepEqual(p.readSave(db),win)
 assert.equal(p.writeSave(db,forged),false)
 db.slots.delete(p.checkpoint+':backup')
 assert.deepEqual(p.readSave(db),win)
})
test('newest safe move survives mirror failure and exposed frames are isolated',()=>{
 const {db,locked}=arrive(1)
 const s=play(db,locked,[['a','filter']])
 const frame=p.currentDashboard(s)
 frame.battle.heroes.boss=0
 assert.ok(p.currentDashboard(s).battle.heroes.boss>0)
 db.fail.add(p.checkpoint+':backup')
 const cut=play(db,s,[['d','dax']])
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),cut)
 assert.equal(p.writeSave(db,s),false)
 assert.equal(p.commitDashboard(db,cut,['d','dax']),null)
 const h=p.currentDashboard(cut).battle.heroes
 assert.equal(h.hand.includes('d'),false)
 assert.equal(h.hand.includes('a'),false)
})
test('team changed on second attempt receives real victory credit in correct pool slots',()=>{
 const {db,locked,difficulty}=arrive(0)
 const lost=lose(db,locked),team=['elixir','chronos','aegis']
 const retry=play(db,lost,[['retry',team,{},'energy']])
 const frame=p.currentDashboard(retry)
 const {line}=simulateDashboard({...frame,difficulty,seed:fightSeed(47,4,frame.attempt)},true,'experienced')
 const won=play(db,retry,line)
 const result=p.dashboardVictory(won)
 assert.deepEqual(result.team,team)
 assert.equal(result.book.wins.elixir,1)
 assert.equal(result.book.wins.ember,3)
 assert.equal(result.book.wins.aegis,4)
 assert.deepEqual(won.pool[2],locked.pool[2])
 assert.deepEqual(won.claims,locked.claims)
})
