import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {fifthWin,simulateSas} from './sas-fixtures.mjs'
import {sasLines} from './sas-lines.mjs'
import {memory} from './inbox-fixtures.mjs'
import {contracts} from '../live/contracts.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'

function play(db,s,line){
 for(const move of line){
  const next=p.commitSas(db,s,move)
  assert.ok(next,JSON.stringify(move))
  assert.deepEqual(p.readSave(db),next)
  s=next
 }
 return s
}
for(const [i,name] of contracts.entries())test(name+' · sixth rescue, failed writes and rollback through both rewards',()=>{
 const {db,done}=fifthWin(i),{team,line}=sasLines[i]
 const locked=p.confirmSas(db,done,team)
 assert.equal(p.commitSas(db,locked,['draw']),null)
 assert.equal(p.commitSas(db,locked,['retry',team,{},'none']),null)
 const mid=play(db,locked,line.slice(0,4))
 const preview=p.previewKitchenReturn(db)
 db.fail.add(p.checkpoint+':backup')
 const next=play(db,mid,line.slice(4,5))
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),next)
 assert.equal(p.confirmKitchenReturn(db,preview,true),null)
 db.fail.clear()
 const before=play(db,next,line.slice(5,-1))
 db.fail.add(p.checkpoint)
 assert.equal(p.commitSas(db,before,line.at(-1)),null)
 assert.deepEqual(p.readSave(db),before)
 db.fail.clear()
 const win=play(db,before,line.slice(-1))
 assert.equal(win.phase,'free6')
 assert.equal(p.commitSas(db,before,line.at(-1)),null)
 assert.equal(p.commitSas(db,win,['end']),null)
 const result=p.sasVictory(win)
 assert.deepEqual(result.team,team)
 assert.equal(result.book.stage,6)
 assert.equal(result.book.pending,null)
 assert.equal(result.hero,done.route[5])
 assert.equal(win.pool.length,9)
 assert.equal(result.book.wins[result.hero.toLowerCase()],0)
 assert.deepEqual(win.rescued,done.route.slice(0,6))
 assert.deepEqual(win.claims,done.claims)
 assert.deepEqual(win.queryLog,done.queryLog)
 assert.equal(p.equipment(win,8).length,3)
 assert.equal(win.pool[8].hp,win.pool[8].max)
 const broken=structuredClone(win)
 broken.sasLog.events.pop()
 assert.equal(p.ready(broken),false)
 assert.equal(p.ready({...win,claims:win.claims.concat(win.claims[0])}),false)
 assert.equal(p.ready({...win,rescued:win.route}),false)
 const forged=structuredClone(win)
 forged.pool[8].hp--
 assert.equal(p.ready(forged),false)
 const back=p.previewKitchenReturn(db)
 assert.deepEqual(back.lost.victories,[4,5,6])
 assert.deepEqual(back.lost.rescued,win.route.slice(3,6))
 assert.deepEqual(back.lost.upgrades,done.claims.slice(2).map(c=>c.key))
 const room=p.confirmKitchenReturn(db,back,true)
 assert.equal(room.phase,'room')
 assert.equal(room.pool.length,6)
 assert.deepEqual(room.discoveries,win.discoveries)
 assert.equal(p.writeSave(db,win),false)
})
test('loss then a changed team with exactly one aid, new attempt owns the victory',()=>{
 const {db,done}=fifthWin(1),choices=p.sasTeams(done)
 let lost=p.confirmSas(db,done,choices[0])
 for(let i=0;i<30&&p.currentSas(lost).battle.outcome==='active';i++)lost=play(db,lost,[['end']])
 assert.equal(p.currentSas(lost).battle.outcome,'loss')
 assert.deepEqual(p.sasRetryOptions(lost),choices)
 const team=sasLines[1].team
 assert.notDeepEqual(team,choices[0])
 assert.ok(choices.some(t=>team.every(id=>t.includes(id))))
 const gear=p.sasRetryOptions(lost,team)
 assert.ok(gear.help.includes('hp')&&!('hand' in gear))
 assert.equal(p.commitSas(db,lost,['retry',team,{},['card','h']]),null)
 assert.equal(p.commitSas(db,lost,['retry',team,{},['energy','hp']]),null)
 for(const help of ['hp',['card','x'],'energy','none']){
  const branch=memory(lost),retry=play(branch,lost,[['retry',team,{},help]])
  const frame=p.currentSas(retry),h=frame.battle.heroes
  assert.deepEqual(retry.pool,done.pool)
  assert.equal(p.writeSave(branch,lost),false)
  assert.equal(frame.attempt,1)
  assert.deepEqual(h.team.map(t=>t.hp),gear.life.map((hp,i)=>Math.min(h.team[i].max,hp+(help==='hp'?4:0))))
  if(Array.isArray(help))assert.ok(h.hand.includes('x'))
  assert.equal(h.hand.length,5)
  assert.equal(h.energy,help==='energy'?6:5)
  const two=play(branch,retry,[['end']])
  assert.equal(p.currentSas(two).battle.heroes.energy,help==='energy'?6:5)
  const three=play(branch,two,[['end']])
  assert.equal(p.currentSas(three).battle.heroes.energy,5)
 }
 const retry=play(db,lost,[['retry',team,{},'energy']])
 const run=simulateSas({...p.currentSas(retry),difficulty:done.difficulty,seed:fightSeed(47,6,1)},'experienced')
 const win=play(db,retry,run.line)
 assert.deepEqual(p.sasVictory(win).team,team)
 assert.equal(p.currentSas(win).attempt,1)
})
