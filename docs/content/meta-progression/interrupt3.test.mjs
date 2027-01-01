import test from 'node:test'
import assert from 'node:assert/strict'
import {series,replay} from './routes3.mjs'
import * as deps from './fixture3.mjs'
import {pages} from './.inputs/mp3/docs/content/kitchen-story/pace.mjs'
import {action,context} from './.inputs/mp3/v2/live/combat.mjs'
import {integrations} from './bridge3.mjs'
import {empty,fresh,install,v21Battle} from './campaign.mjs'
import {memory} from './storage.mjs'
import {submit} from './autosave.mjs'
import {deliver} from './delivery.mjs'
import {pack,unpack} from './transfer.mjs'
const {P,C,S,K,BD}=deps
const api=integrations({...deps,pages}),{codecs}=api
const json=x=>JSON.parse(JSON.stringify(x))
async function play(fault,at){
 let p=P.next(P.next(P.choose(P.next(P.fresh(undefined,C.contracts[1])),'Hex',47)))
 const s=fresh('crash',p.difficulty,p.route.map(x=>x.toLowerCase()))
 s.team=P.partyFor(p).map(x=>x.toLowerCase())
 function sync(x,path){
   x.battle=v21Battle(path,'attempt')
   x.team.forEach((h,i)=>x.health[h].hp=path.run.s.life[i])
   return x
 }
 let db=memory(install(empty(),1,sync(s,p),codecs))
 const commands=['u','p','w','end','grant','one','two']
 for(const [i,k] of commands.entries()){
   const cmd={expected:i,run:s.run,id:'c'+i,kind:i===4?'reward':i===3?'turn':'card',time:i,confirmed:true,slot:1}
   if(i===4)cmd.claim='entitlement'
   const doIt=()=>i>4?deliver(db,1,s.run,i-4):submit(db,cmd,x=>{
     if(i===4)return {state:x,events:['a','b'].map(key=>({key,type:'guide',mode:'campaign',inBattle:true}))}
     const path=x.battle.payload
     const move=action(context(path.run),path.run.s,k)
     return {state:sync(x,P.saveTurn(path,{...path.run,s:move.after}))}
   },codecs)
   if(i===at){
     const prior=await db.read()
     db.failOnce(fault)
     await assert.rejects(doIt(),/FAULT/)
     const durable=await db.read()
     if(fault!=='after')assert.deepEqual(durable,prior)
     db=memory({...unpack(empty(),pack(durable),codecs),revision:durable.revision})
     assert.equal((await doIt()).duplicate,fault==='after')
   }else await doIt()
 }
 return db.read()
}
test('28 cuts before, during and after a confirmed transition and between events',async()=>{
 const expected=await play()
 for(const fault of ['read','before','staged','after'])for(let i=0;i<7;i++)
   assert.deepEqual(await play(fault,i),expected,fault+'/'+i)
 assert.equal(expected.slots[0].offset,2)
})
test('actual BD18 mid-response, no repeated speaker or duplicate',()=>{
 const party=['hex','aegis','chronos'],battleId='story:9:1'
 const cfg={campaignId:'story',battleId,party,seed:1,boss:'auditor'}
 const before={team:party.map(id=>({id,hp:20,max:30,shield:0})),boss:120,maxBoss:150,ward:0}
 const pkt={source:'commit',model:9,battleId,turn:1,phase:1,seq:1,steps:[{confirmed:true,before,after:before,power:'hex'}]}
 const view={battleId,turn:1,phase:1,seq:1,party,alive:party,outcome:'active'}
 const d=BD.dialogueBridge(cfg)
 assert.equal(d.accept(pkt),2)
 const first=d.next(view),restored=api.resume(json(d.save()))
 assert.equal(restored.accept(pkt),0)
 const second=restored.next(view)
 assert.notEqual(first.speaker,second.speaker)
 assert.deepEqual(second,d.next(view))
 assert.deepEqual(restored.save(),d.save())
 assert.equal(api.resume(json(restored.save())).next(view),null)
})
test('every KS decision including credits, powers, kitchen and chapter transitions',()=>{
 const run=series().next().value
 const normal=replay(run,{preview:true})
 let points=0
 const actual=replay(run,{preview:true,inspect({story,room}){
   const resumed=S.restoreStory(S.saveStory(story))
   assert.deepEqual(resumed,{...story,events:[]})
   assert.deepEqual(K.restore(K.save(room)),{...room,events:[]})
   Object.assign(story,resumed,{events:story.events})
   Object.assign(room,K.restore(K.save(room)),{events:room.events})
   points++
 }})
 assert.ok(points>100)
 assert.deepEqual(actual,normal)
 console.log({points})
})
