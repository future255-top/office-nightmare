import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {queryLines} from './query-lines.mjs'
import {enterQuery,simulateQuery} from './query-fixtures.mjs'
import {memory} from './inbox-fixtures.mjs'
import {dashboardLines} from './dashboard-lines.mjs'
import {poolIds} from './opening-rewards.mjs'
import {contracts,contract} from '../live/contracts.mjs'
import {replayQuery} from '../live/query-rules.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
import {cardsForHero} from '../../docs/simulations/b2-cards.mjs'

function play(db,s,line){
 for(const move of line){
  const next=p.commitQuery(db,s,move)
  assert.ok(next,JSON.stringify(move))
  assert.deepEqual(p.readSave(db),next)
  s=next
 }
 return s
}
for(const [i,name] of contracts.entries())test(name+' · victory through fifth rescue, health, reload and upgrade',()=>{
 const {team,line}=queryLines[i]
 const {db,locked,done}=enterQuery(i,'Elixir',team)
 assert.equal(p.commitQuery(db,locked,['draw']),null)
 assert.equal(p.commitQuery(db,locked,['retry',team,{},'energy']),null)
 assert.deepEqual(p.queryRewards(locked),[])
 const win=play(db,locked,line)
 assert.equal(win.phase,'free5')
 const result=p.queryVictory(win),frame=p.currentQuery(win)
 assert.equal(result.book.stage,5)
 assert.deepEqual(result.book.pending,team)
 assert.equal(result.hero,done.route[4])
 assert.equal(win.pool.length,8)
 assert.equal(result.book.wins[result.hero.toLowerCase()],0)
 assert.deepEqual(win.rescued,done.route.slice(0,5))
 assert.deepEqual(win.claims,done.claims)
 assert.deepEqual(win.dashboardLog,done.dashboardLog)
 const ids=poolIds(win)
 for(const [j,id] of ids.entries()){
  const hero=win.pool[j]
  if(j===7)assert.equal(hero.hp,hero.max)
  else if(!team.includes(id))assert.deepEqual(hero,done.pool[j])
  else{
   const t=frame.battle.heroes.team.find(t=>t.id===id)
   assert.equal(hero.wound,!t.hp)
   assert.equal(hero.hp,Math.min(hero.max,Math.ceil((hero.max+t.hp)/2)+(t.hp?contract(name).regen:0)))
   assert.equal(result.book.wins[id],p.dashboardVictory(done).book.wins[id]+1)
  }
 }
 const options=p.queryRewards(win)
 const keys=team.flatMap(id=>cardsForHero(id).map(c=>c.key))
 assert.ok(options.length&&options.every(c=>keys.includes(c.key)&&c.tier==='II'))
 for(const invalid of [{key:'h',tier:'II'},{key:'Volt-0',tier:'II'},{...options[0],branch:'A'},{...options[0],tier:'III'}])
  assert.equal(p.commitQueryReward(db,win,invalid),null)
 const paid=p.commitQueryReward(db,win,options[0])
 assert.equal(paid.phase,'queryDone')
 assert.equal(paid.claims.length,4)
 assert.deepEqual(p.readSave(db),paid)
 assert.equal(p.queryVictory(paid).book.pending,null)
 assert.equal(Object.values(p.queryVictory(paid).book.owned).filter(c=>c.tier==='II').length,4)
 assert.equal(p.commitQueryReward(db,win,options[1]),null)
 assert.equal(p.commitQueryReward(db,paid,options[1]),null)
 assert.deepEqual(p.queryRewards(paid),[])
 assert.equal(p.commitQuery(db,paid,['end']),null)
 assert.equal(p.writeSave(db,win),false)
 const broken=structuredClone(paid)
 broken.pool[0].hp++
 assert.equal(p.ready(broken),false)
 broken.pool=paid.pool
 broken.queryLog.events.pop()
 assert.equal(p.ready(broken),false)
 assert.equal(p.ready({...paid,claims:win.claims}),false)
})
test('actual loss, altered trio, HP cap, guaranteed card and energy for exactly two turns',()=>{
 const {db,locked,done}=enterQuery(1)
 let lost=locked
 for(let i=0;i<30&&p.currentQuery(lost).battle.outcome==='active';i++)lost=play(db,lost,[['end']])
 assert.equal(p.currentQuery(lost).battle.outcome,'loss')
 assert.equal(p.queryRetryOptions(lost).length,35)
 const team=['aegis','chronos','elixir'],gear=p.queryRetryOptions(lost,team)
 assert.ok(gear.help.includes('hp')&&!('hand' in gear))
 assert.equal(p.queryRetryOptions(lost,['aurora','oracle','hex']).help.includes('hp'),false)
 assert.equal(p.commitQuery(db,lost,['retry',team,{},['card','h']]),null)
 assert.equal(p.commitQuery(db,lost,['retry',team,{},['energy','hp']]),null)
 for(const help of ['hp',['card','x'],'energy','none']){
  const branch=memory(lost)
  const retry=play(branch,lost,[['retry',team,{},help]])
  const frame=p.currentQuery(retry),h=frame.battle.heroes
  assert.deepEqual(retry.pool,done.pool)
  assert.equal(p.writeSave(branch,lost),false)
  assert.equal(frame.attempt,1)
  assert.deepEqual(h.team.map(t=>t.hp),gear.life.map((hp,i)=>Math.min(h.team[i].max,hp+(help==='hp'?4:0))))
  if(Array.isArray(help))assert.ok(h.hand.includes('x'))
  assert.equal(h.hand.length,5)
  assert.equal(h.energy,help==='energy'?6:5)
  const two=play(branch,retry,[['end']])
  assert.equal(p.currentQuery(two).battle.heroes.energy,help==='energy'?6:5)
  const three=play(branch,two,[['end']])
  assert.equal(p.currentQuery(three).battle.heroes.energy,5)
 }
 const retry=play(db,lost,[['retry',team,{},'energy']])
 const run=simulateQuery({...p.currentQuery(retry),difficulty:done.difficulty,seed:fightSeed(47,5,1)},'experienced')
 const win=play(db,retry,run.line)
 assert.deepEqual(p.queryVictory(win).team,team)
 assert.equal(p.queryVictory(win).book.wins.elixir,1)
 assert.equal(p.queryVictory(win).book.wins.ember,4)
})
test('simultaneous defeat and reflection restore the same hand without a free retry',()=>{
 const {db,locked,battle,difficulty,seed}=enterQuery(1)
 const line=[["p"],["v",0],["h"],["end"],["r"],["d"],["p"],["w"],["a"],["end"],["g"],["v",0],["end"],["p"],["w"],["d"],["a"],["r"],["end"],["v",0],["u"],["end"],["a"],["r"],["d"],["p"],["g"],["end"],["h"],["v",0],["r"],["u"],["end"],["r"],["v",0],["a"],["d"],["g"],["end"],["g"],["r"],["d"],["a"],["u"],["end"],["u"],["!0"],["end"]]
 const report=replayQuery(battle,difficulty,seed,line)
 assert.equal(report.battle.outcome,'draw')
 assert.ok(report.last.result.reflected)
 const s=play(db,locked,line)
 assert.deepEqual(s.queryLog.events.at(-1),['draw'])
 assert.deepEqual(p.currentQuery(s).battle,battle)
 assert.equal(p.currentQuery(s).attempt,0)
 assert.equal(p.queryRetryOptions(s),null)
 assert.deepEqual(s.rescued,locked.rescued)
 assert.ok(report.found.every(id=>s.discoveries.includes(id)))
 assert.equal(p.ready({...s,queryLog:{v:1,events:line}}),false)
})
test('failed saves, safe copy and kitchen return after two claims, repeat cannot duplicate either',()=>{
 const {team,line}=queryLines[1],{db,locked}=enterQuery(1,'Elixir',team)
 const mid=play(db,locked,line.slice(0,4))
 const plan=p.previewKitchenReturn(db)
 db.fail.add(p.checkpoint+':backup')
 const next=play(db,mid,line.slice(4,5))
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),next)
 assert.equal(p.confirmKitchenReturn(db,plan,true),null)
 const before=play(db,next,line.slice(5,-1))
 db.fail.add(p.checkpoint)
 assert.equal(p.commitQuery(db,before,line.at(-1)),null)
 assert.deepEqual(p.readSave(db),before)
 db.fail.delete(p.checkpoint)
 const win=play(db,before,line.slice(-1))
 const choice=p.queryRewards(win)[0]
 db.fail.add(p.checkpoint)
 assert.equal(p.commitQueryReward(db,win,choice),null)
 db.fail.delete(p.checkpoint)
 const paid=p.commitQueryReward(db,win,choice)
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),paid)
 const view=p.previewKitchenReturn(db)
 assert.deepEqual(view.lost.rescued,paid.route.slice(3,5))
 assert.deepEqual(view.lost.upgrades,['h',choice.key])
 const room=p.confirmKitchenReturn(db,view,true)
 assert.equal(room.phase,'room')
 assert.deepEqual(room.discoveries,paid.discoveries)
 assert.equal(room.pool.length,6)
 assert.equal(p.writeSave(db,paid),false)
 let s=p.confirmDashboard(db,room)
 for(const move of dashboardLines[1])s=p.commitDashboard(db,s,move)
 assert.equal(s.phase,'dashboardDone')
 s=p.confirmQuery(db,s,team)
 const again=play(db,s,line)
 assert.equal(again.phase,'queryDone')
 assert.deepEqual(again.claims,paid.claims)
 assert.deepEqual(p.queryVictory(again),p.queryVictory(paid))
 assert.deepEqual(p.queryClaim(again),{stage:5,previous:choice.key,confirmed:choice.key})
 assert.equal(p.commitQueryReward(db,again,choice),null)
})
