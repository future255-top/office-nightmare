import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts} from '../live/contracts.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
import {cards,cardsForHero} from '../../docs/simulations/b2-cards.mjs'
import {rescuable} from './catalog.mjs'
import {poolIds} from './opening-rewards.mjs'
import {memory,starters,through,thirdWin} from './inbox-fixtures.mjs'
import {dashboardLines} from './dashboard-lines.mjs'
import {arrive,simulateDashboard} from './dashboard-fixtures.mjs'

const reward=(key,tier='II')=>({key,tier})
function play(db,s,line){
 for(const move of line){
  s=p.commitDashboard(db,s,move)
  assert.ok(s,JSON.stringify(move))
 }
 assert.equal(s.phase,'free4')
 return s
}
function custom({db,won},team){
 const room=p.commitKitchen(db,won,['enter'])
 const chosen=p.commitKitchen(db,room,['team',team,{}])??room
 const locked=p.confirmDashboard(db,chosen)
 assert.deepEqual(p.currentDashboard(locked).choice.team,team)
 const start={...p.dashboardEntry(locked),seed:fightSeed(locked.run.seed,4),difficulty:locked.difficulty}
 const {line}=simulateDashboard(start,true,'experienced')
 return play(db,locked,line)
}
for(const [i,name] of contracts.entries())test(name+' · exactly one upgrade, including reserve cards, no extra credit',()=>{
 const {db,locked}=arrive(i)
 assert.deepEqual(p.dashboardRewards(locked),[])
 assert.equal(p.commitDashboardReward(db,locked,reward('g')),null)
 const win=play(db,locked,dashboardLines[i]),options=p.dashboardRewards(win)
 const eligible=cards.filter(c=>starters.includes(c.heroId)&&!win.claims.some(a=>a.key===c.key))
 assert.equal(options.length,10)
 assert.deepEqual(options.map(x=>x.key).sort(),eligible.map(x=>x.key).sort())
 const hero=win.route[3].toLowerCase()
 assert.deepEqual(p.dashboardInventory(win,'absent'),[])
 assert.equal(p.dashboardInventory(win,hero).length,3)
 for(const invalid of [null,{},'u',reward('u','III'),reward('u','I'),reward('x'),reward('C'),
    reward(cardsForHero(hero)[0].key),{...reward('u'),branch:'A'},{...reward('u'),replace:'d'}])
  assert.equal(p.commitDashboardReward(db,win,invalid),null)
 for(const choice of options){
  const branch=memory(win)
  const paid=p.commitDashboardReward(branch,win,choice)
  assert.equal(paid.phase,'dashboardDone')
  assert.deepEqual(p.readSave(branch),paid)
  assert.equal(paid.claims.length,3)
  for(const key of ['pool','rescued','dashboardLog','kitchen','lowest','difficulty','discoveries'])
   assert.deepEqual(paid[key],win[key])
  const result=p.dashboardVictory(paid)
  assert.equal(result.book.pending,null)
  assert.deepEqual(result.choice,choice)
  assert.deepEqual(result.book.wins,p.dashboardVictory(win).book.wins)
  assert.equal(result.book.wins[hero],0)
  assert.deepEqual(p.dashboardRewards(paid),[])
  const upgraded=Object.values(result.book.owned).filter(c=>c.tier==='II')
  assert.equal(upgraded.length,3)
  const owner=cards.find(c=>c.key===choice.key).heroId
  assert.equal(p.dashboardInventory(paid,owner).find(c=>c.key===choice.key).tier,'II')
  assert.equal(p.commitDashboardReward(branch,win,choice),null)
  assert.equal(p.commitDashboardReward(branch,paid,choice),null)
  assert.equal(p.commitDashboard(branch,paid,['end']),null)
  assert.equal(p.writeSave(branch,win),false)
  const alternative=structuredClone(paid)
  alternative.claims[2].key=options.find(c=>c.key!==choice.key).key
  assert.equal(p.ready(alternative),true)
  assert.equal(p.writeSave(branch,alternative),false)
  assert.deepEqual(p.readSave(branch),paid)
 }
})
test('all seven rescue routes · reward follows the hero in the winning trio, not the position',()=>{
 for(const first of rescuable){
  const start=thirdWin(0,first),id=first.toLowerCase(),team=[id,'chronos','aegis']
  const s=custom(start,team)
  const choices=p.dashboardRewards(s)
  assert.ok(!choices.some(o=>cardsForHero('ember').some(c=>c.key===o.key)))
  const keys=cardsForHero(id).filter(c=>c.kind==='base').map(c=>c.key)
  for(const key of keys)assert.ok(choices.some(o=>o.key===key))
  const paid=p.commitDashboardReward(start.db,s,reward(keys[0]))
  const win=p.dashboardVictory(p.readSave(start.db))
  assert.deepEqual(win.team,team)
  assert.equal(win.book.wins[id],1)
  assert.equal(win.book.wins.ember,3)
  assert.equal(p.equipment(paid,poolIds(paid).indexOf(id)).find(c=>c.key===keys[0]).rank,2)
  assert.equal(p.dashboardInventory(paid,id).length,3)
  assert.equal(p.dashboardInventory(paid,s.route[3].toLowerCase()).every(c=>c.tier==='I'),true)
 }
})
test('two actual Elixir victories unlock her fourth card, upgrading it leaves the three equipped',()=>{
 const done=through(0),db=memory(done),team=['aegis','chronos','elixir']
 let s=p.confirmInbox(db,done,starters)
 while(p.currentInbox(s).battle.outcome==='active')s=p.commitInbox(db,s,['end'])
 const moves=[['retry',team,{},'energy'],['u'],['x'],['d'],['end'],['g'],['!1'],['a'],['end'],
  ['x'],['u'],['end'],['a'],['x'],['v',0],['end'],['u'],['a'],['d'],['end'],['x'],['t',0],['end'],['a'],['u']]
 for(const move of moves)s=p.commitInbox(db,s,move)
 assert.equal(p.inboxVictory(s).book.wins.elixir,1)
 const win=custom({db,won:s},team)
 assert.deepEqual(p.dashboardVictory(win).unlocked,['E'])
 const paid=p.commitDashboardReward(db,win,reward('E'))
 const result=p.dashboardVictory(p.readSave(db))
 assert.equal(result.book.wins.elixir,2)
 assert.equal(result.book.pending,null)
 assert.deepEqual(p.dashboardInventory(paid,'elixir').find(c=>c.key==='E'),{key:'E',tier:'II',active:false})
 assert.deepEqual(p.equipment(paid,3),p.equipment(win,3))
 assert.equal(p.equipment(paid,3).length,3)
})
test('failed claim, backup loss and corrupt claims never mint an extra upgrade',()=>{
 const {db,locked}=arrive(1)
 const win=play(db,locked,dashboardLines[1]),choice=p.dashboardRewards(win)[0]
 const before=[...db.slots]
 db.fail.add(p.checkpoint)
 assert.equal(p.commitDashboardReward(db,win,choice),null)
 assert.deepEqual([...db.slots],before)
 assert.deepEqual(p.dashboardRewards(p.readSave(db))[0],choice)
 db.fail.clear()
 db.fail.add(p.checkpoint+':backup')
 let warnings=0
 const done=p.commitDashboardReward(db,win,choice,()=>warnings++)
 assert.equal(warnings,1)
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),done)
 assert.equal(p.commitDashboardReward(db,win,choice),null)
 for(const bad of [{kind:'II',key:'x'},{kind:'II',key:'C'},{kind:'III',key:choice.key},
   {...done.claims[2],replace:'u'},{...done.claims[2],branch:'A'},null]){
  const broken=structuredClone(done)
  broken.claims[2]=bad
  assert.equal(p.ready(broken),false)
  db.setItem(p.checkpoint,JSON.stringify(broken))
  assert.deepEqual(p.readSave(db),done)
 }
 assert.equal(p.ready({...done,claims:win.claims}),false)
 assert.equal(p.ready({...win,claims:done.claims}),false)
 assert.equal(p.ready({...done,claims:[...done.claims,done.claims[2]]}),false)
 const previous=structuredClone(win)
 previous.phase='dashboard'
 previous.dashboardLog.events.pop()
 previous.rescued=locked.rescued
 previous.pool=locked.pool
 assert.equal(p.ready(previous),true)
 assert.equal(p.writeSave(memory(previous),done),false)
})
test('inventory follows changed loadout on replay, without losing the kitchen minimum',()=>{
 const {db,won}=thirdWin(1)
 let room=p.commitKitchen(db,won,['enter'])
 for(const name of [contracts[0],contracts[2]])room=p.commitKitchen(db,room,['contract',name])
 room=p.commitKitchen(db,room,['team',starters,{ember:'h'}])
 const locked=p.confirmDashboard(db,room)
 assert.equal(p.equipment(locked,2).find(c=>c.key==='C').rank,2)
 let lost=locked
 for(let n=0;n<30&&p.currentDashboard(lost).battle.outcome==='active';n++)
  lost=p.commitDashboard(db,lost,['end'])
 const team=['oracle','ember','aegis'],changes={ember:'w'}
 const preview=p.dashboardRetryOptions(lost,team,changes)
 assert.ok(preview.active.some(c=>c.key==='h'))
 assert.ok(!preview.active.some(c=>c.key==='w'))
 assert.equal(p.commitDashboard(db,lost,['retry',team,changes,['card','w']]),null)
 const retry=p.commitDashboard(db,lost,['retry',team,changes,['card','C']])
 const next=p.readSave(db),frame=p.currentDashboard(next)
 assert.deepEqual(next,retry)
 assert.equal(next.lowest,contracts[0])
 assert.equal(next.difficulty,contracts[2])
 assert.equal(frame.battle.heroes.boss,155)
 assert.ok(frame.battle.heroes.hand.includes('C'))
 for(const id of team){
  const cards=p.equipment(next,poolIds(next).indexOf(id))
  const actual=frame.battle.deck.filter(c=>c.owner===id)
  assert.deepEqual(cards,actual.map(c=>({key:c.key,rank:c.tier==='II'?2:1})))
 }
 assert.equal(p.dashboardInventory(next,'ember').find(c=>!c.active).key,'w')
 assert.deepEqual(p.dashboardInventory(next,'aurora'),[])
})
