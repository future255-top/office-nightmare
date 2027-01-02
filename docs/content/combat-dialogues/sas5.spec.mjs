import test from 'node:test'
import assert from 'node:assert/strict'
import {common,receipts,fork} from './fixtures5.mjs'
import {dependencies} from './route5.mjs'
import {config5,project5,readCommit} from './encounter5.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const root=process.env.B11_ROOT,api=await dependencies(root)
const {replaySas}=await import(pathToFileURL(resolve(root,'v2/live/sas-rules.mjs')))
const {fightSeed}=await import(pathToFileURL(resolve(root,'v2/live/opening-tactics.mjs')))
const run=common()[1],d=run.battles[3],rs=receipts(run,d),cfg=config5(rs[0],{run:'t'})
test('BD48 · charged cost only after actual play, same carrier ultimate has no surcharge',()=>{
 const f=fork(api,d,9),before=d.frames[9]
 assert.equal(before.battle.opening.overflow,1)
 const r=readCommit(api.p,f.db,f.step(['t',0]))
 const ack=project5({...cfg,branch:r.lineage},r)
 assert.deepEqual(ack.facts.find(x=>x.type==='surcharge'),{type:'surcharge',actor:'elixir',paid:3,extra:1})
 assert.equal(r.after.battle.heroes.energy,2)
 const s=structuredClone(before.battle)
 s.heroes.charge=6
 delete s.heroes.usedBy
 const play=line=>replaySas(s,run.contract,fightSeed(47,6),line)
 const move=['!1'],a=play([]),b=play([move])
 const facts=project5(cfg,{...rs[1],before:{...a,attempt:0},after:{...b,attempt:0},move}).facts
 assert.ok(!facts.some(x=>x.type==='surcharge'))
 assert.equal(facts.find(x=>x.type==='ultiCost').extra,0)
})
test('BD48 · 6a settles only after last minion, no dying boss response',()=>{
 const effects=rs.map(r=>project5(cfg,r).facts)
 assert.ok(effects.flat().some(f=>f.type==='macro'&&cfg.party.includes(f.carrier)))
 assert.ok(effects.flat().some(f=>f.type==='overflow'))
 assert.ok(effects[42].some(f=>f.type==='records'&&f.alive===1))
 assert.ok(effects[43].some(f=>f.type==='recordDown'&&f.alive===0))
 assert.ok(!effects[43].some(f=>f.type==='rebound'))
 assert.ok(effects[46].some(f=>f.type==='rebound'&&f.damage===4))
 assert.ok(effects.at(-1).some(f=>f.type==='win'))
 assert.ok(!effects.at(-1).some(f=>['legacy','response','rebound'].includes(f.type)))
})
