// Executable host example only. Never import this driver into the game.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {clientConfig,clientBridge} from './client.mjs'
import {checkpoint,resumeClient} from './resume-client.mjs'
import {voiceHistory} from './voice-history.mjs'
const root=pathToFileURL(resolve(process.argv[2],'v2')+'/').href
const path=await import(root+'campaign/path.mjs')
const {context,action}=await import(root+'live/combat.mjs')
const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
const persist=candidate=>{
 assert.ok(path.writeSave(storage,candidate))
 return path.readSave(storage)
}
const game=path.startCampaign(undefined,'Pracovný deň')
const start=persist(path.next(path.next(path.choose(path.next(game),'Elixir',47))))
const ctx=context(start.run),profile='example'
const cfg=clientConfig(start,ctx,{profile,timing:'salient',personal:true,seed:17})
const history=voiceHistory(profile)
const b=clientBridge(cfg,history.prior(cfg.campaignId))
const receipt={source:'commit',written:true,kind:'start',seq:1,battleId:cfg.battleId,prior:start,current:start,ctx}
const entry=b.accept(receipt)
assert.ok(entry)
const first=b.next(entry.view)
assert.ok(first)
history.heard(first)
// Only the example has exactly one durable revision at this point.
const record=JSON.parse(JSON.stringify(checkpoint(b,'entry-1',entry.view)))
const loaded=path.readSave(storage)
assert.deepEqual(loaded,start)
const restored=resumeClient(cfg,record,'entry-1',entry.view)
assert.ok(restored)
assert.equal(restored.next(entry.view),null)
const frame=action(ctx,loaded.run.s,loaded.run.s.hand[0],0)
assert.equal(restored.accept({source:'preview',frame}),null)
const current=persist(path.saveTurn(loaded,{...loaded.run,s:frame.after}))
const accepted=restored.accept({...receipt,kind:'action',seq:2,prior:loaded,current,frame})
assert.ok(accepted)
assert.equal(restored.accept(receipt),null)
assert.ok(accepted.view.seq===2&&history.save().used.length===1)
console.log(JSON.stringify({speaker:first.speaker,seq:accepted.view.seq,confirmed:accepted.facts.map(x=>x.type)}))
// Optional forward compatibility smoke test. Not part of the d8b87ad0 counts.
if(path.confirmRetry){
 let state=current
 for(let i=0;i<60&&state.run.s.life.some(Boolean)&&state.run.s.boss;i++){
  const end=action(ctx,state.run.s,'end')
  state=persist(path.saveTurn(state,{...state.run,s:end.after}))
 }
 const choices=path.retryChoices(state)
 assert.ok(choices?.length)
 for(const choice of choices){
  const copy=new Map(store)
  const db={getItem:k=>copy.get(k),setItem:(k,v)=>copy.set(k,v)}
  const q=path.confirmRetry(db,state,choice)
  assert.ok(q)
  assert.deepEqual(q,path.readSave(db))
  const next=context(q.run),config=clientConfig(q,next,{profile,seed:17,timing:'salient'})
  assert.notEqual(config.battleId,cfg.battleId)
  const bridge=clientBridge(config)
  const opening={...receipt,battleId:config.battleId,prior:q,current:q,ctx:next}
  const got=bridge.accept(opening)
  assert.equal(got.facts[0].type,'retry')
  assert.equal(got.facts[0].aid,Array.isArray(choice)?'card':choice)
  const end=action(next,q.run.s,'end')
  assert.ok(path.writeSave(db,path.saveTurn(q,{...q.run,s:end.after})))
  const ack=bridge.accept({...opening,seq:2,kind:'action',frame:end,current:path.readSave(db)})
  assert.ok(ack)
 }
 console.log(JSON.stringify({retryChoices:choices.length}))
}
