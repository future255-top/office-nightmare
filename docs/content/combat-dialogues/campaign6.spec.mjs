import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {rooms,recipes} from './fixtures6.mjs'
import {listen} from './rhythm6.mjs'
import {config5,project5} from './encounter5.mjs'
for(const [i,room] of rooms().entries())test('BD65 · live state pairs, restore, refusals and claims · '+room.difficulty,()=>{
 const {attempts,trace,times}=JSON.parse(readFileSync(process.env.BD_DATA+'/path'+i+'.json'))
 assert.equal(attempts.flatMap(x=>x.rows).length,times.length)
 const lost=attempts.filter(x=>x.label==='loss')
 assert.deepEqual(lost.map(x=>x.number),i===1?[0,1,2,3]:[0,1])
 assert.notDeepEqual(lost[0].party,lost[1].party)
 const ids=new Set()
 let heard
 for(const x of attempts){
  const rs=x.rows.map(r=>({...r,recipes})),run='test'+i
  const cfg=config5(rs[0],{run,seed:47})
  assert.ok(!ids.has(cfg.battleId))
  ids.add(cfg.battleId)
  if(!x.number)heard=undefined
  const a=listen(rs,{run,heard})
  heard=a.heard
  assert.deepEqual(a.log.map(k=>k.lines.map(l=>l.id)),x.spoken)
  assert.equal(listen(rs,{run,mute:true}).texts.length,0)
  assert.equal(a.stats.outcome,['primary','different','restore'].includes(x.label)?'win':
    x.label==='loss'&&x!==lost.at(-1)?'loss':'active')
  for(const r of rs){
   const packet=project5(cfg,r)
   for(const f of [r.before,r.after].filter(Boolean)){
    const trap={get(){throw Error('future read')}}
    Object.defineProperty(f.battle,'rng',trap)
    Object.defineProperty(f.battle.heroes,'pile',trap)
   }
   assert.deepEqual(project5(cfg,r),packet)
  }
 }
 assert.deepEqual(trace.filter(r=>r.result.startsWith('copy')).map(r=>r.result),['copy II','copy IIIA','copy IIIB'])
 assert.ok(trace.some(x=>x.result==='write failed'&&!x.committed))
 assert.equal(trace.filter(x=>x.result==='stale'&&!x.committed).length,2)
 assert.ok(trace.some(x=>x.result==='restore win'&&x.phase==='meetingDone'))
 assert.ok(trace.some(x=>x.result==='different win'&&x.phase==='free7'))
 assert.ok(trace.some(x=>x.result==='contract'&&x.difficulty!==room.difficulty))
})
