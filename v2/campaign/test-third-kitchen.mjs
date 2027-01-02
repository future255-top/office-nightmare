import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {beforeThird} from './third-kitchen.mjs'
import {memory} from './inbox-fixtures.mjs'
import {ninthWin} from './third-fixtures.mjs'
import {contracts} from '../live/contracts.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'

for(const [i,name] of contracts.entries())test(name+' · third kitchen, reversible mastery and permanent reserve',()=>{
 const end=ninthWin(i),db=memory(end),win=p.auditorVictory(end)
 const ticket=p.previewKitchenReturn(db)
 const play=(s,...move)=>p.commitKitchen(db,s,move)
 assert.equal(play(end,'branches',[['a','A']]),null)
 db.fail.add(p.checkpoint)
 assert.equal(play(end,'enter'),null)
 assert.deepEqual(p.readSave(db),end)
 db.fail.clear()
 const room=play(end,'enter')
 assert.equal(room?.phase,'room3')
 assert.equal(p.confirmKitchenReturn(db,ticket,true),null)
 assert.equal(p.previewKitchenReturn(db),null)
 assert.equal(play(room,'enter'),null)
 assert.equal(room.pool.length,10)
 assert.ok(room.pool.every(h=>h.hp===h.max&&!h.wound))
 assert.deepEqual(beforeThird(room),end)
 const s=p.kitchenState(room)
 assert.deepEqual(s.free,win.free)
 assert.deepEqual(s.book,win.book)
 assert.equal(p.roomInventory(room,s.free.hero).find(c=>c.key===s.free.key).tier,'II')
 const all=p.kitchenTeams(room)
 assert.equal(all.length,120)
 assert.equal(new Set(all.map(t=>t.join())).size,120)
 for(const team of all)assert.equal(p.previewKitchen(room,team).active.length,9)
 const owned=cards.filter(c=>s.book.owned[c.id]?.tier==='III')
 const change=owned.map(c=>[c.key,s.book.owned[c.id].branch==='A'?'B':'A'])
 assert.ok(change.length)
 const bad=[[],[change[0],change[0]],[[s.free.key,'B']],[...change,['unknown','A']],[[change[0][0],'C']]]
 for(const swaps of bad)assert.equal(play(room,'branches',swaps),null)
 const swapped=play(room,'branches',change)
 assert.equal(play(swapped,'branches',change),null)
 assert.equal(play(room,'contract',contracts[(i+1)%3]),null)
 assert.equal(p.writeSave(db,room),false)
 const team=all.find(t=>t.includes('aurora')&&t.includes(owned[0].heroId)&&!t.includes('hex'))
 const selected=play(swapped,'team',team,{})
 assert.deepEqual(p.kitchenState(selected).team,team)
 for(const [key,branch] of change){
  const c=owned.find(c=>c.key===key)
  assert.equal(p.roomInventory(selected,c.heroId).find(x=>x.key===key).branch,branch)
 }
 const restored=play(selected,'branches',owned.map(c=>[c.key,s.book.owned[c.id].branch]))
 assert.deepEqual(p.kitchenState(restored).book,win.book)
 const first=play(restored,'contract',contracts[(i+1)%3])
 const last=play(first,'contract',name)
 assert.equal(last.lowest,contracts[Math.min(i,(i+1)%3)])
 assert.deepEqual(beforeThird(last),end)
 assert.deepEqual(last.claims,end.claims)
 assert.deepEqual(p.readSave(db),last)
 const forged=structuredClone(last)
 forged.thirdKitchen.events[0][1][0][1]='X'
 assert.equal(p.ready(forged),false)
 assert.equal(p.ready({...end,thirdKitchen:last.thirdKitchen}),false)
 assert.equal(p.ready({...last,pool:end.pool}),false)
 db.slots.set(p.checkpoint,'{')
 db.slots.set(p.checkpoint+':backup',JSON.stringify(room))
 assert.deepEqual(p.readSave(db),last)
})
