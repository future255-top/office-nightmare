import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dialogueBridge} from './safe.mjs'
import {checkpoint,resumeClient} from './resume-client.mjs'
const party=['hex','aegis','chronos']
const cfg={campaignId:'c',battleId:'a',party,seed:1,boss:'auditor'}
const before={team:party.map(id=>({id,hp:20,max:30,shield:0})),boss:120,maxBoss:150,ward:0}
const packet={source:'commit',model:9,battleId:'a',turn:1,phase:1,seq:1,
 steps:[{confirmed:true,before,after:before,power:'hex'}]}
const view={battleId:'a',turn:1,phase:1,seq:1,party,alive:party,outcome:'active'}
test('BD40 · a dropped revision, dead speaker or cutscene clears an interrupted answer',()=>{
 const b=dialogueBridge(cfg)
 assert.equal(b.accept(packet),2)
 b.next(view)
 const saved=JSON.parse(JSON.stringify(checkpoint(b,'commit',view)))
 const restore=(v=view)=>resumeClient(cfg,saved,'commit',v)
 assert.equal(checkpoint(b,'',view),null)
 assert.equal(resumeClient(cfg,saved,'older',view),null)
 assert.equal(restore({...view,seq:2}),null)
 const line=restore().next(view)
 assert.deepEqual(line,b.next(view))
 const dead={...view,alive:party.filter(id=>id!==line.speaker&&id!=='hex')}
 assert.equal(restore(dead),null)
 const c=restore()
 assert.equal(c.next(dead),null)
 assert.equal(c.next(view),null)
 assert.equal(restore({...view,scene:true}).next(view),null)
 saved.snapshot.cursor=-1
 assert.equal(restore(),null)
})
test('BD40 · recovery measurements are separate from extended Elixir',()=>{
 const read=file=>JSON.parse(readFileSync(new URL(file,import.meta.url)))
 const {report:r,controlled}=read('extremes-4.json')
 assert.deepEqual(controlled,['partial','down','draw'])
 assert.equal(r.interruptions,r.lines+r.everyStep)
 assert.ok(r.peak>=3&&r.groups>0&&r.duringExchange>0&&r.retries>0)
 assert.equal(r.packets,15460+518)
 const m=read('marathon-4.json')
 assert.equal(m.longest.turn,193)
 assert.ok(m.longest.windows.length<=6&&m.longest.windows.at(-1)>96)
})
