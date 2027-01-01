import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {thirdWin,starters} from './inbox-fixtures.mjs'
import {dashboardLines} from './dashboard-lines.mjs'
import {queryLines} from './query-lines.mjs'
import {sasLines} from './sas-lines.mjs'
import {beforeSecond} from './second-kitchen.mjs'
import {contracts} from '../live/contracts.mjs'

const change=(db,s,name)=>p.commitKitchen(db,s,['contract',name])
function throughSix(i){
 const {db,won}=thirdWin(i)
 let s=p.commitKitchen(db,won,['enter'])
 if(i===1){
  s=change(db,s,contracts[0])
  s=change(db,s,contracts[1])
 }
 s=p.confirmDashboard(db,s)
 for(const move of dashboardLines[i])s=p.commitDashboard(db,s,move)
 s=p.commitDashboardReward(db,s,{key:'h',tier:'II'})
 s=p.confirmQuery(db,s,queryLines[i].team)
 for(const move of queryLines[i].line)s=p.commitQuery(db,s,move)
 s=p.commitQueryReward(db,s,p.queryRewards(s)[0])
 s=p.confirmSas(db,s,sasLines[i].team)
 for(const move of sasLines[i].line)s=p.commitSas(db,s,move)
 assert.equal(s.phase,'free6')
 return {db,s}
}
for(const [i,name] of contracts.entries())test(name+' · nine healed, 84 teams, earlier claims, lowest difficulty and protected writes',()=>{
 const {db,s}=throughSix(i)
 const stale=p.previewKitchenReturn(db)
 assert.equal(change(db,s,contracts[(i+1)%3]),null)
 db.fail.add(p.checkpoint)
 assert.equal(p.commitKitchen(db,s,['enter']),null)
 assert.deepEqual(p.readSave(db),s)
 db.fail.clear()
 const room=p.commitKitchen(db,s,['enter'])
 assert.equal(room.phase,'room2')
 assert.deepEqual(beforeSecond(room),s)
 assert.deepEqual(p.readSave(db),room)
 assert.equal(p.confirmKitchenReturn(db,stale,true),null)
 assert.equal(p.previewKitchenReturn(db),null)
 assert.equal(p.commitKitchen(db,room,['enter']),null)
 assert.equal(p.commitKitchen(db,room,['return']),null)
 assert.equal(p.confirmDashboard(db,room),null)
 assert.equal(p.commitSas(db,room,['end']),null)
 assert.deepEqual(room.claims,s.claims)
 assert.equal(room.pool.length,9)
 assert.ok(room.pool.every(h=>h.hp===h.max&&!h.wound))
 const state=p.kitchenState(room),teams=p.kitchenTeams(room)
 assert.equal(state.visit,2)
 assert.equal(state.book.stage,6)
 assert.equal(state.book.pending,null)
 assert.equal(state.roster[8],s.route[5].toLowerCase())
 assert.deepEqual(state.team,sasLines[i].team)
 assert.equal(teams.length,84)
 for(const ids of teams){
  const team=ids.toReversed()
  const gear=p.previewKitchen(room,team)
  assert.deepEqual(gear.team,team)
  assert.equal(gear.active.length,9)
  assert.ok(!('pile' in gear||'hand' in gear||'rng' in gear))
 }
 assert.equal(p.previewKitchen(room,[s.route[6].toLowerCase(),'chronos','ember']),null)
 assert.equal(p.previewKitchen(room,starters,{hex:'Hex-0'}),null)
 const team=['chronos','ember',state.roster[8]]
 const chosen=p.commitKitchen(db,room,['team',team,{ember:'w'}])
 assert.deepEqual(p.kitchenState(chosen).team,team)
 assert.ok(!p.equipment(chosen,2).some(c=>c.key==='w'))
 assert.equal(p.commitKitchen(db,chosen,['team',team,{}]),null)
 assert.equal(p.commitKitchen(db,room,['team',starters,{}]),null)
 const depart=p.commitKitchen(db,chosen,['team',teams.find(t=>!t.includes('ember')),{}])
 assert.equal(p.kitchenState(depart).inactive.ember,'w')
 db.fail.add(p.checkpoint+':backup')
 const changed=change(db,depart,contracts[(i+1)%3])
 db.slots.delete(p.checkpoint)
 assert.deepEqual(p.readSave(db),changed)
 assert.equal(changed.difficulty,contracts[(i+1)%3])
 const back=change(db,changed,name)
 assert.equal(back.lowest,contracts[0])
 assert.deepEqual(beforeSecond(back),s)
 assert.deepEqual(p.kitchenState(back).book,state.book)
 assert.equal(p.writeSave(db,chosen),false)
 assert.equal(p.ready({...back,lowest:contracts[2]}),false)
 const forged=structuredClone(back)
 forged.pool[8].hp--
 assert.equal(p.ready(forged),false)
 assert.equal(p.ready({...back,secondKitchen:{visit:2,events:[['return']]}}),false)
 assert.equal(p.ready({...s,secondKitchen:room.secondKitchen}),false)
 assert.equal(p.ready({...back,secondKitchen:{...back.secondKitchen,visit:1}}),false)
})
