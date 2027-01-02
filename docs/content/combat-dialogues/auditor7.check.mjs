import test from 'node:test'
import assert from 'node:assert/strict'
import {load,entry,auditorLines,replay,frames,canWaive} from './fixtures7.mjs'
import {auditor7,available7,auditText} from './auditor7.mjs'
const {team,line}=auditorLines[1],a=entry(9,load('base1')[9].base,team)
const cut=line.findIndex(m=>m[1]==='hex'),prefix=line.slice(0,cut)
const before=replay(a,prefix),yes=['end','hex'],no=['end']
const event=(before,after)=>auditor7({before,after,move:after.last.move})
test('BD73 · logged bonus only. Decline preserves the charge, acceptance is unique',()=>{
 const spent=replay(a,[...prefix,yes]),held=replay(a,[...prefix,no])
 assert.equal(available7(before),true)
 assert.equal(event(replay(a,prefix.slice(0,-1)),before).objection,'offered')
 const e=event(before,spent)
 assert.equal(e.objection,'accepted')
 assert.ok(auditText(e,1))
 assert.equal(event(before,held).objection,'declined')
 assert.ok(spent.battle.hexUsed&&!held.battle.hexUsed)
 assert.equal(spent.last.result.strike.bonus,0)
 assert.equal(held.last.result.strike.force-spent.last.result.strike.force,e.waived)
 assert.equal(e.waived,before.announcement.bonus)
 assert.deepEqual(spent.battle.opening.recent,held.battle.opening.recent)
 assert.equal(spent.last.result.strike.findings,held.last.result.strike.findings)
 assert.throws(()=>replay(a,[...prefix,yes,yes]))
 assert.equal(available7(before),true)
})
test('BD73 · no bonus, downed Hex, replay and fresh attempt',()=>{
 const first=replay(a,[])
 assert.equal(first.announcement.bonus,0)
 assert.throws(()=>replay(a,[yes]))
 assert.equal(auditor7({after:first,reset:'retry'}).objection,'unused')
 const gone=structuredClone(before)
 gone.battle.heroes.team.find(h=>h.id==='hex').hp=0
 assert.ok(!available7(gone)&&!canWaive(gone.battle,gone.announcement))
 const fs=frames(a,line),facts=fs.slice(1).map((f,i)=>event(fs[i],f))
 assert.equal(facts.filter(f=>f.objection==='accepted').length,1)
 assert.equal(facts.at(-1).outcome,'win')
 assert.ok(facts.some(f=>f.repeated))
})
test('BD73 · burn before resolution cannot report a successful reduction',()=>{
 const battle=structuredClone(before.battle)
 Object.assign(battle.heroes,{boss:1,fire:[4]})
 const altered={...a,battle}
 const e=event(replay(altered,[]),replay(altered,[yes]))
 assert.equal(e.attack,null)
 assert.equal(e.objection,'cancelled')
 assert.ok(e.cancelled&&!e.waived)
})
