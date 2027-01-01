import test from 'node:test'
import assert from 'node:assert/strict'
import {clientConfig,clientBridge,clientReceipt} from './client.mjs'
function fixture(){
 const s={b:0,turn:1,life:[48,32,28],sh:[0,0,0],boss:80,ward:0,hand:['a'],rng:333}
 const ctx={a:{life:s.life,slots:[0,1,2],owner:()=>1,active:k=>k,intent:()=>({target:[0]})}}
 const p={campaignNo:1,route:['Elixir'],difficulty:'Pracovný deň',phase:'hydra',edition:'D5',
  run:{entry:s,s,seed:3,attempt:0,aid:'none'},discoveries:[]}
 const cfg=clientConfig(p,ctx,{profile:'local'})
 const start={source:'commit',written:true,kind:'start',seq:1,battleId:cfg.battleId,ctx,prior:p,current:p}
 const after={...s,boss:72,hand:[]}
 const action={...start,kind:'action',seq:2,current:{...p,run:{...p.run,s:after}},
  frame:{before:s,after,id:'a',hero:1,owner:1,intent:{target:[0]}}}
 return {cfg,start,action,s}
}
test('BD31 · no preview, duplicate, foreign battle, stale state or failed write',()=>{
 const {cfg,start,action}=fixture(),b=clientBridge(cfg)
 assert.ok(b.accept(start).count)
 for(const patch of [{source:'preview'},{source:'ai'},{written:false},{battleId:'old'},{seq:3},
  {current:start.current},{frame:{...action.frame,hero:2}}])assert.equal(b.accept({...action,...patch}),null)
 const r=b.accept(action)
 assert.equal(r.facts[0].actor,'chronos')
 assert.equal(b.accept(action),null)
 assert.ok(!/hand|rng|pile/.test(JSON.stringify(b.save())))
})
test('BD31 · strike absorption, real casualties, death by fire, draw before rollover',()=>{
 const {cfg,action,s}=fixture()
 function end(sh,forces,life,result='active',lethal=false){
  const before={...s,sh},after={...s,life,turn:2,boss:['draw','win'].includes(result)?0:80}
  const p={...action.prior,run:{...action.prior.run,s:before}}
  const q={...p,run:{...p.run,s:result==='draw'?s:after}}
  if(result==='draw')q.retry='draw'
  if(result==='win')q.phase='03b'
  const frame={before,after,id:'end',strike:{forces,target:[0]},stop:forces.map((n,i)=>Math.min(sh[i],n)),lethal}
  const r=clientReceipt(cfg,{...action,frame,prior:p,current:q})
  assert.equal(r.packet.outcome,result)
  return r.facts.map(x=>x.type)
 }
 assert.deepEqual(end([6,0,0],[6,0,0],s.life),['blocked'])
 assert.deepEqual(end([4,0,0],[6,0,0],[46,32,28]),['partial'])
 assert.deepEqual(end(s.sh,s.life,s.sh,'draw'),['down','down','down','draw'])
 assert.deepEqual(end(s.sh,s.life,s.sh,'loss'),['down','down','down','loss'])
 assert.deepEqual(end(s.sh,s.sh,s.life,'win',true),['win'])
})
test('BD31 · identity after substitution, attempt and draw IDs',()=>{
 const {start}=fixture()
 const c=structuredClone(start.prior)
 c.phase='keeper';c.run.s.b=1
 const ctx={a:{slots:[3,1,2]}}
 const opts={profile:'one'}
 assert.throws(()=>clientConfig(c,ctx,opts))
 c.run.exchange=null
 const cfg=clientConfig(c,ctx,opts)
 assert.deepEqual(cfg.party,['elixir','chronos','ember'])
 assert.notEqual(cfg.battleId,clientConfig(c,ctx,{...opts,draws:1}).battleId)
 c.run.attempt=1
 assert.notEqual(cfg.battleId,clientConfig(c,ctx,opts).battleId)
})
