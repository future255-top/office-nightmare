import test from 'node:test'
import assert from 'node:assert/strict'
import {external} from './fixtures6.mjs'
const mp=f=>external(process.env.MP_ROOT,'docs/content/meta-progression/'+f)
const ks=f=>external(process.env.KS_ROOT,'docs/content/kitchen-story/'+f)
const [{channels5},{opening4},{empty,install},{memory},{deps},Client,Lesson,Priority,{limits}]=await Promise.all([
 ...['content5','opening4','campaign','storage','sources5'].map(mp),
 external(process.env.BD_ROOT,'docs/content/combat-dialogues/client'),ks('live-tutor'),ks('priority4'),
 external(process.env.B11_ROOT,'docs/simulations/b3-abilities')])
const channels=channels5({...deps,Client,Lesson,Priority,limits}),host=opening4(deps,channels)
const command=root=>({slot:1,run:'MP6',id:'m'+root.revision,expected:root.revision,time:root.revision,confirmed:true})
for(const mode of ['off','first'])test('BD64 · MP66 durable channel, crash, duplicate and wrong order · '+mode,async()=>{
 let db=memory(install(empty(),1,host.create('MP6',{seed:47,first:'Elixir',difficulty:'Pracovný deň'}),host.codecs))
 const start=await db.read()
 const a=await channels.stage(db,command(start),host.codecs,{mode})
 const d=(await db.read()).slots[0].current.dialogue
 assert.equal(d.item.channel,mode==='off'?'voice':'tutor')
 const tx=(cmd,status)=>channels.consume(db,cmd,host.codecs,a.output,status)
 await assert.rejects(tx(command(await db.read()),'consumed'),/ORDER/)
 for(const status of ['delivered','acknowledged','consumed']){
  const cmd=command(await db.read())
  if(status==='acknowledged'){
   db.failOnce('staged')
   await assert.rejects(tx(cmd,status),/FAULT_/)
  }
  const r=await tx(cmd,status)
  assert.equal(!!r.output,status==='consumed')
  db=memory(JSON.parse(JSON.stringify(await db.read())))
  const dup=await tx(cmd,status)
  assert.ok(dup.duplicate&&!dup.output)
 }
 const before=start.slots[0].current.battle.payload
 let receipt
 await host.step(db,command(await db.read()),{type:'play',op:'u',aim:0},e=>{receipt=e.frame})
 await channels.stage(db,command(await db.read()),host.codecs,{before,receipt,mode})
 const next=(await db.read()).slots[0].current.dialogue
 assert.equal(next.voice.run.engine.log.at(-1).seq,2)
 await assert.rejects(channels.stage(db,command(await db.read()),host.codecs),/ALREADY_STAGED/)
})
