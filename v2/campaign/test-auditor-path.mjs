import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {memory} from './inbox-fixtures.mjs'
import {eighthWin} from './auditor-fixtures.mjs'
import {auditorLines} from './auditor-lines.mjs'
import {contracts} from '../live/contracts.mjs'

for(const [i,name] of contracts.entries())test(name+' · stored objection, no eighth rescue, permanent reserve only',()=>{
 const base=eighthWin(i),{team,line}=auditorLines[i],db=memory(base)
 const start=p.confirmAuditor(db,base,team)
 assert.equal(p.commitAuditor(db,start,['end','hex']),null)
 assert.equal(p.commitAuditor(db,start,['draw']),null)
 assert.equal(p.commitAuditor(db,start,['retry',team,{},'none']),null)
 const prefix={...start,phase:'auditor',auditorLog:{v:1,events:line.slice(0,-1)}}
 const f=p.currentAuditor(prefix)
 assert.equal(f.battle.hexUsed,true)
 prefix.discoveries=[...new Set([...prefix.discoveries,...f.found])]
 const saved=memory(prefix)
 const ticket=p.previewKitchenReturn(saved)
 saved.fail.add(p.checkpoint)
 assert.equal(p.commitAuditor(saved,prefix,line.at(-1)),null)
 assert.deepEqual(p.readSave(saved),prefix)
 saved.fail.clear()
 const end=p.commitAuditor(saved,prefix,line.at(-1))
 assert.equal(end.phase,'auditorDone')
 assert.equal(p.confirmKitchenReturn(saved,ticket,true),null)
 assert.equal(p.commitAuditor(saved,prefix,line.at(-1)),null)
 assert.equal(p.commitAuditor(saved,end,['end']),null)
 const win=p.auditorVictory(p.readSave(saved))
 assert.equal(win.book.stage,9)
 assert.ok(!win.book.pending)
 assert.ok(!team.includes(win.free.hero))
 assert.deepEqual(end.claims,base.claims)
 assert.deepEqual(end.rescued,base.route)
 assert.equal(end.pool.length,10)
 assert.equal(p.auditorInventory(end,'hex').find(c=>c.key==='Hex-0').tier,'I')
 const forged=structuredClone(end)
 forged.pool[0].hp--
 assert.equal(p.ready(forged),false)
 assert.equal(p.ready({...prefix,phase:'auditorDone'}),false)
 const pre=p.previewKitchenReturn(saved)
 assert.deepEqual(pre.lost.victories,[7,8,9])
 assert.deepEqual(pre.lost.reserve,win.free)
 const room=p.confirmKitchenReturn(saved,pre,true)
 assert.equal(room.phase,'room2')
 assert.deepEqual(room.discoveries,end.discoveries)
 assert.equal(room.pool.length,9)
 assert.equal(p.writeSave(saved,end),false)
})
test('loss and retry · keep Hex and prohibit a second choice of aid',()=>{
 const base=eighthWin(1),{team}=auditorLines[1],db=memory(base)
 let s=p.confirmAuditor(db,base,team)
 for(let n=0;n<30&&p.currentAuditor(s).battle.outcome==='active';n++)s=p.commitAuditor(db,s,['end'])
 assert.equal(p.currentAuditor(s).battle.outcome,'loss')
 assert.equal(p.auditorVictory(s),null)
 assert.equal(p.commitAuditor(db,s,['retry',['oracle','volt','aegis'],{},'energy']),null)
 const nextTeam=p.auditorRetryOptions(s).find(t=>t.includes('aegis'))
 const gear=p.auditorRetryOptions(s,nextTeam)
 assert.ok(gear.help.includes('energy'))
 const retry=p.commitAuditor(db,s,['retry',nextTeam,{},'energy'])
 const frame=p.currentAuditor(p.readSave(db))
 assert.equal(frame.attempt,1)
 assert.equal(frame.battle.heroes.energy,6)
 assert.equal(frame.battle.hexUsed,false)
 assert.equal(p.commitAuditor(db,retry,['retry',team,{},'hp']),null)
 assert.deepEqual(retry.claims,base.claims)
})
