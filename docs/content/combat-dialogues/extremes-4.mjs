import {clients} from './client-data.mjs'
import {clientBridge,clientConfig} from './client.mjs'
import {checkpoint,resumeClient,resumePackets} from './resume-client.mjs'
import {dialogueBridge} from './safe.mjs'
import {confirmedLiveFrame} from './events.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const [root,folder]=process.argv.slice(2)
const base=pathToFileURL(resolve(root,'v2')+'/').href
const p=await import(base+'campaign/path.mjs')
const {action,context,outcome}=await import(base+'live/combat.mjs')
const json=x=>JSON.parse(JSON.stringify(x))
const runs=clients(folder)
const byTurn=runs.flatMap(r=>r.duels).sort((a,b)=>a.turns-b.turns)
const shortest=byTurn[0],longest=byTurn.at(-1)
const report={min:shortest.turns,max:longest.turns,attempts:0,retries:0,packets:0,lines:0,groups:0,peak:0,
 interruptions:0,duringExchange:0,everyStep:0}
for(const r of runs){
 let prior
 for(const d of r.duels){
  report.attempts++
  if(d.cfg.attempt>1)report.retries++
  const cfg={...d.cfg,timing:'salient',personal:true}
  const baseline=dialogueBridge(cfg,prior)
  let live=dialogueBridge(cfg,prior)
  for(const packet of d.packets){
   const view={...confirmedLiveFrame(cfg,packet),party:cfg.party}
   const size=view.events.length
   if(size>1)report.groups++
   report.peak=Math.max(report.peak,size)
   const revision='step-'+(++report.packets)
   const n=baseline.accept(packet)
   assert.equal(live.accept(packet),n)
   assert.equal(live.status().fault,null)
   function resume(){
    const saved=json(checkpoint(live,revision,view))
    assert.ok(saved)
    assert.equal(resumeClient(cfg,saved,'other',view),null)
    live=resumePackets(cfg,saved,revision,view)
    assert.ok(live)
    assert.equal(live.accept(packet),0)
    report.interruptions++
   }
   if(d===shortest||d===longest){resume();report.everyStep++}
   for(let j=0;j<n;j++){
    const line=baseline.next(view)
    assert.ok(line)
    assert.deepEqual(live.next(view),line)
    report.lines++
    resume()
    if(j+1<n){
     report.duringExchange++
     const saved=checkpoint(live,revision,view)
     const changed={...view,alive:view.alive.slice(1)}
     const stale=resumeClient(cfg,saved,revision,view)
     assert.equal(stale.next(changed),null)
     assert.equal(stale.next(view),null)
     assert.equal(resumeClient(cfg,saved,revision,changed),null)
    }
   }
   assert.equal(live.next(view),null)
  }
  assert.deepEqual(live.save(),baseline.save())
  prior=live.memory()
 }
}
// Controlled near-death fixture. Real action, save and replay, not a sampled fight.
const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
function write(q){
 assert.ok(p.writeSave(storage,q))
 const saved=p.readSave(storage)
 assert.deepEqual(saved,json(q))
 return saved
}
const entry=write(p.next(p.next(p.choose(p.next(p.startCampaign(undefined,'Pracovný deň')),'Elixir',47))))
const ctx=context(entry.run),cfg=clientConfig(entry,ctx,{profile:'probe'})
const start={source:'commit',written:true,kind:'start',seq:1,battleId:cfg.battleId,prior:entry,current:entry,ctx}
const b=clientBridge(cfg),first=b.accept(start)
const saved=json(checkpoint(b,'open',first.view))
const renewed=resumeClient(cfg,saved,'open',first.view)
assert.deepEqual(renewed.next(first.view),b.next(first.view))
const s={...entry.run.s,life:[1,0,0],boss:1,reflect:true,sh:[2,0,0],target:[0]}
const prior=write({...entry,run:{...entry.run,s}})
const frame=action(ctx,prior.run.s,'end')
assert.equal(outcome(frame.after),'draw')
assert.equal(frame.strike.reflected,1)
const next=p.saveTurn(prior,{...prior.run,s:frame.after})
const receipt={...start,kind:'action',seq:2,prior,frame,current:next}
assert.equal(p.writeSave({...storage,setItem(){throw Error('interrupted')}},next),false)
assert.deepEqual(p.readSave(storage),prior)
assert.equal(renewed.accept({...receipt,written:false}),null)
receipt.current=write(next)
const result=renewed.accept(receipt)
assert.ok(result)
assert.equal(result.count,0)
assert.deepEqual(result.facts.map(x=>x.type),['partial','down','draw'])
assert.deepEqual(receipt.current.run.s,entry.run.entry)
const cfg2=clientConfig(receipt.current,ctx,{profile:'probe',draws:1})
assert.notEqual(cfg2.battleId,cfg.battleId)
const retry=clientBridge(cfg2)
assert.equal(retry.accept(receipt),null)
assert.equal(retry.accept({...start,battleId:cfg2.battleId,prior:receipt.current,current:receipt.current}).facts[0].type,'retry')
console.log(JSON.stringify({report,controlled:result.facts.map(x=>x.type)},null,1))
