import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {memory} from './inbox-fixtures.mjs'
import {tenthWin} from './archivist-fixtures.mjs'
import {archivistLines} from './archivist-lines.mjs'
import {kpiLines} from './kpi-lines.mjs'
import {contracts} from '../live/contracts.mjs'

function finish(start,line,stage){
 const archive=stage===11,key=archive?'archivist':'kpi'
 const current=archive?p.currentArchivist:p.currentKpi
 const commit=archive?p.commitArchivist:p.commitKpi
 const prefix={...start,phase:key,[key+'Log']:{v:1,events:line.slice(0,-1)}}
 const f=current(prefix)
 prefix.discoveries=[...new Set([...prefix.discoveries,...f.found])]
 assert.equal(p.ready(prefix),true)
 const db=memory(prefix)
 db.fail.add(p.checkpoint)
 assert.equal(commit(db,prefix,line.at(-1)),null)
 assert.deepEqual(p.readSave(db),prefix)
 db.fail.clear()
 const end=commit(db,prefix,line.at(-1))
 assert.ok(end)
 assert.equal(commit(db,prefix,line.at(-1)),null)
 return {db,end}
}
for(const [i,name] of contracts.entries())test(name+' · victory, two paid claims, kitchen return, automatic replay',()=>{
 const tenth=tenthWin(i),initial=memory(tenth),{team,line}=archivistLines[i]
 assert.deepEqual(p.replicatorNotice(tenth),{stage:12,required:'nox'})
 assert.equal(p.confirmArchivist(initial,tenth,team,{bad:1}),null)
 initial.fail.add(p.checkpoint)
 assert.equal(p.confirmArchivist(initial,tenth,team),null)
 initial.fail.clear()
 const start=p.confirmArchivist(initial,tenth,team)
 assert.equal(start?.phase,'archivistOpening')
 assert.equal(p.archivistEntry(start).announcement.phase,1)
 assert.equal(p.archivistEntry(start).battle.seal,null)
 assert.equal(p.equipment(start,0).length,3)
 assert.equal(p.commitArchivist(initial,start,['aurora']),null)
 assert.equal(p.commitKitchen(initial,start,['contract','Nadčasy']),null)
 assert.equal(p.commitArchivist(initial,start,['retry',team,{},'energy']),null)
 const {db,end}=finish(start,line,11)
 assert.equal(end.phase,'prize11')
 assert.equal(p.archivistVictory(end).book.stage,11)
 assert.equal(end.rescued.length,7)
 assert.ok(p.currentArchivist(end).battle.broken>=3)
 const stale=p.previewKitchenReturn(db),offer=p.archivistRewards(end)[0]
 assert.equal(p.commitArchivistReward(db,end,{...offer,key:'unknown'}),null)
 db.fail.add(p.checkpoint)
 assert.equal(p.commitArchivistReward(db,end,offer),null)
 assert.deepEqual(p.readSave(db),end)
 db.fail.clear()
 const paid=p.commitArchivistReward(db,end,offer)
 assert.equal(paid.phase,'archivistDone')
 assert.equal(paid.claims.length,8)
 assert.equal(p.archivistVictory(paid).book.pending,null)
 assert.equal(p.confirmKitchenReturn(db,stale,true),null)
 assert.equal(p.commitArchivistReward(db,end,offer),null)
 assert.equal(p.writeSave(db,tenth),false)
 for(const change of [s=>s.claims.at(-1).key='missing',s=>s.archivistLog.events.unshift(['aurora']),
   s=>s.pool[0].hp=0,s=>s.archivistChoice.team[1]=team[0]]){
  const copy=structuredClone(paid)
  change(copy)
  assert.equal(p.ready(copy),false)
 }
 const back=p.previewKitchenReturn(db)
 assert.deepEqual(back.lost.victories,[10,11])
 assert.equal(back.lost.upgrades[1].key,offer.key)
 const room=p.confirmKitchenReturn(db,back,true)
 assert.equal(room?.phase,'room3')
 assert.equal(room.claims.length,6)
 assert.equal(p.kitchenState(room).book.stage,9)
 assert.deepEqual(room.discoveries,paid.discoveries)
 assert.equal(p.writeSave(db,paid),false)
 const wrong=structuredClone(room)
 wrong.thirdKitchen.events.at(-1)[1]=null
 assert.equal(p.ready(wrong),false)
 const again=finish(p.confirmKpi(db,room),kpiLines[i].line,10)
 assert.equal(again.end.phase,'kpiDone')
 const repeated=finish(p.confirmArchivist(again.db,again.end,team),line,11).end
 assert.equal(repeated.phase,'archivistDone')
 assert.deepEqual(repeated.claims,paid.claims)
 assert.deepEqual(p.archivistVictory(repeated).book,p.archivistVictory(paid).book)
 assert.deepEqual(p.archivistRewards(repeated),[])
})

test('loss, blocked key, clean retry and a single benefit',()=>{
 const tenth=tenthWin(1),db=memory(tenth),{team}=archivistLines[1]
 let s=p.confirmArchivist(db,tenth,team)
 s=p.commitArchivist(db,s,['end'])
 const first=p.currentArchivist(s)
 assert.ok(first.battle.seal)
 assert.ok(!first.legal.moves.some(row=>row.includes(first.battle.seal.key)))
 assert.equal(p.commitArchivist(db,s,[first.battle.seal.key]),null)
 db.fail.add(p.checkpoint+':backup')
 let degraded=false
 s=p.commitArchivist(db,s,['end'],()=>{degraded=true})
 assert.equal(degraded,true)
 db.fail.clear()
 db.slots.set(p.checkpoint,'invalid')
 assert.deepEqual(p.readSave(db),s)
 assert.equal(p.currentArchivist(s).battle.heroes.ward,12)
 for(let i=0;i<30&&p.currentArchivist(s).battle.outcome==='active';i++)s=p.commitArchivist(db,s,['end'])
 assert.equal(p.currentArchivist(s).battle.outcome,'loss')
 assert.deepEqual(p.archivistRewards(s),[])
 assert.equal(p.archivistRetryOptions(s).length,120)
 const changed=['hex','nox','volt']
 assert.ok(p.archivistRetryOptions(s,changed).help.includes('energy'))
 assert.equal(p.commitArchivist(db,s,['retry',changed,{},['hp','energy']]),null)
 const alt=memory(s),gear=p.archivistRetryOptions(s,changed)
 const key=gear.active.at(-1).key
 const withCard=p.commitArchivist(alt,s,['retry',changed,{},['card',key]])
 const heroHand=p.currentArchivist(withCard).battle.heroes
 assert.equal(heroHand.hand.length,5)
 assert.ok(heroHand.hand.includes(key))
 assert.equal(heroHand.energy,5)
 const retry=p.commitArchivist(db,s,['retry',changed,{},'energy'])
 const f=p.currentArchivist(retry)
 assert.equal(f.attempt,1)
 assert.equal(f.battle.heroes.energy,6)
 assert.equal(f.battle.broken,0)
 assert.equal(f.battle.heroes.ward,0)
 assert.deepEqual(f.choice.team,changed)
 assert.equal(p.commitArchivist(db,retry,['retry',team,{},'energy']),null)
 assert.equal(p.commitKitchen(db,retry,['branches',[['a','A']]]),null)
 const back=p.previewKitchenReturn(db)
 assert.deepEqual(back.lost.victories,[10])
 assert.equal(p.confirmKitchenReturn(db,back,true).phase,'room3')
})
