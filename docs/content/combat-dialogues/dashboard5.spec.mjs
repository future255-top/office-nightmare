import test from 'node:test'
import assert from 'node:assert/strict'
import {common,fork,receipts} from './fixtures5.mjs'
import {config5,project5} from './encounter5.mjs'
import {dependencies} from './route5.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {confirmedLiveFrame} from './events.mjs'
const root=process.env.B11_ROOT,api=await dependencies(root)
const {position}=await import(pathToFileURL(resolve(root,'v2/campaign/dashboard-fixtures.mjs')))
test('BD46 · filter, DAX, ward, full health, phase, dead target and direct damage',()=>{
 for(const run of common()){
  const d=run.battles[1],rows=receipts(run,d),cfg=config5(rows[0],{run:'t'})
  const packets=rows.map(r=>project5(cfg,r))
  const broken=packets.filter(x=>x.facts.some(f=>f.type==='shattered'))
  assert.deepEqual(broken.map(x=>x.facts.find(f=>f.type==='shattered')),
   [{type:'shattered',id:'filter',last:false},{type:'shattered',id:'dax',last:true}])
  for(const a of broken){
   assert.equal(a.packet.outcome,'active')
   assert.ok(a.facts.some(f=>f.type==='ward'))
   assert.ok(!confirmedLiveFrame(cfg,a.packet).events.some(e=>['defeated','hit'].includes(e.type)))
  }
  assert.ok(packets.some(x=>x.facts.some(f=>f.type==='phase')))
  assert.ok(packets.some(x=>x.facts.some(f=>f.type==='bossHit')))
  const at=d.frames.findIndex(x=>x.battle.opening?.crystals.filter===0&&x.legal.moves.some(([k,id])=>k==='d'&&id==='dax'))
  assert.ok(at>0)
  const f=fork(api,d,at),prev=f.state
  assert.equal(f.step(['d','filter']).state,null)
  assert.deepEqual(api.p.readSave(f.db),prev)
 }
})
test('BD46 · controlled B11 reflection win and simultaneous draw, no phantom crystal kill',()=>{
 for(const life of [[48,32,28],[1,0,0]]){
  const {m,s}=position({turn:3,boss:3,dax:0,filter:0,life,charge:6})
  const a=m.step(s,['!0']).state,step=m.step(a,['end'])
  const x=common()[1],rs=receipts(x,x.battles[1]),cfg=config5(rs[0],{run:'t'})
  const announcement=m.intent(a)
  const r={...rs[1],move:['end'],before:{battle:a,announcement,attempt:0},
   after:{battle:step.state,announcement:null,attempt:0,last:{announcement,move:['end'],result:step.result}}}
  const ack=project5(cfg,r)
  assert.ok(ack.facts.some(f=>f.type==='reflection'))
  assert.equal(ack.packet.outcome,life[0]===1?'draw':'win')
  assert.ok(!ack.facts.some(f=>f.type==='shattered'))
 }
})
