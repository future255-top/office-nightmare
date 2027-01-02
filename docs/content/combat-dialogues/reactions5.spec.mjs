import test from 'node:test'
import assert from 'node:assert/strict'
import {startDialogue,battleCatalog} from './dialogue.mjs'
import {reactionLines,resolve5} from './reactions5.mjs'
import {common,receipts} from './fixtures5.mjs'
import {encounter5,config5} from './encounter5.mjs'
test('BD49 · 16 meanings, 48 accessible lines, collision-free stable IDs',()=>{
 const all=battleCatalog.flatMap(g=>g.lines)
 for(const k of ['id','text'])assert.equal(new Set(all.map(l=>l[k])).size,1451)
 const party=['aegis','chronos','ember']
 for(const boss of ['inbox','dashboard','query','sas']){
  const cues=new Set(reactionLines.filter(l=>l.boss===boss).map(l=>l.cue))
  assert.equal(cues.size,4)
  for(const cue of cues){
   const f={battleId:'v',seq:1,turn:1,phase:1,alive:party,events:[{type:'reaction',cue}]}
   const texts=new Set()
   for(let seed=0;seed<25;seed++){
    const d=startDialogue({boss,party,seed,battleId:'v'})
    const [l]=d.advance(f)
    assert.equal(l.speaker,boss)
    assert.ok(l.text.length<=64)
    texts.add(l.text)
    assert.deepEqual(d.advance({...f,seq:2,turn:4}),[])
   }
   assert.equal(texts.size,3)
  }
 }
 const s={}
 resolve5('query',[{type:'join',targets:1}],s)
 assert.deepEqual(s,{})
})
test('BD49 · live selector reads specific confirmed events and restores across all four stages',()=>{
 const seen=new Set()
 for(const x of common())for(const d of x.battles){
  const rs=receipts(x,d),cfg=config5(rs[0],{run:'t'})
  const game=encounter5(cfg)
  for(const r of rs){
   const a=game.accept(r)
   assert.ok(a)
   const lines=Array.from({length:a.count},()=>game.next(a.view))
   if(lines.some(l=>l.id.startsWith('bd5.')))assert.ok(a.packet.steps[0].cue)
   if(game.save().run.engine.log.at(-1).events.some(e=>e.type==='reaction'))seen.add(cfg.boss)
  }
  assert.deepEqual(encounter5(cfg,null,game.save()).status(),game.status())
 }
 assert.equal(seen.size,4)
})
