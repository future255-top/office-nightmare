import test from 'node:test'
import assert from 'node:assert/strict'
import {experiments,windowFor} from './timing.mjs'
import {startDialogue,restoreDialogue} from './dialogue.mjs'
test('BD27 · slow first phase, release third voice but keep the fourth',()=>{
 const ctx={timing:'adaptive',boss:'architect',phase:1,last:1,ratio:.7,heroCount:1}
 const events=[{type:'strike',amount:3}]
 const run=(turn,bossCount)=>{
  const c={...ctx,turn,bossCount}
  windowFor(c,events)
  return c.bossCount
 }
 assert.equal(run(95,2),4)
 assert.equal(run(96,2),2)
 assert.equal(run(140,3),4)
})
test('BD27 · online limits, scenes, gaps and replay at three speeds',()=>{
 for(const timing of experiments)for(const tutorial of [true,false])for(const n of [4,9,47,193]){
  const party=['aegis','ember','chronos']
  const d=startDialogue({timing,tutorial,party,boss:'architect',battleId:'a',seed:25})
  let last=-5,boss=0,hero=0
  for(let turn=1;turn<=n;turn++){
   const phase=turn>.92*n?3:turn>.75*n?2:1
   const out=d.advance({battleId:'a',turn,phase,seq:turn,alive:party,blocked:turn===3,ratio:1-turn/n,
    outcome:turn===n?'win':'active',events:['open','phase','hit','strike','heavy','ultimate','critical','blocked']
     .map(type=>({type,actor:'ember',amount:5}))})
   if(!out.length)continue
   assert.ok(turn!==3&&turn!==4&&turn-last>=(tutorial?3:2))
   last=turn
   for(const l of out)if(l.speaker==='architect')boss++;else hero++
  }
  assert.ok(boss<=(tutorial?2:4)&&hero<=(tutorial?1:2))
  assert.deepEqual(restoreDialogue(d.save(),'a').save(),d.save())
 }
})
import {readFileSync} from 'node:fs'
test('BD27 · legacy control, five schedules and diagnostic kept separate',()=>{
 const s=JSON.parse(readFileSync(new URL('silence.json',import.meta.url)))
 assert.equal(s.normal.bd18.pair,35)
 assert.equal(s.normal.bd18.n,4414)
 assert.equal(s.steps,253395)
 for(const name of ['bd18','reserve',...experiments]){
  assert.equal(s.all[name].n,5817)
  assert.equal(s.extreme[name].n,11)
  const {n,boss,hero}=s.normal[name]
  assert.ok(boss/n>=3&&boss/n<=4&&hero/n>=1&&hero/n<=2)
 }
 assert.ok(s.extreme.adaptive.max<s.extreme.bd18.max)
 const d=s.details.find(r=>r.turns===193).results
 assert.equal(d.adaptive.gap,82)
 assert.equal(d.bd18.gap,159)
})
