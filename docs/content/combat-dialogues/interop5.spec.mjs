import test from 'node:test'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {common,receipts} from './fixtures5.mjs'
import {dialogueBridge} from './safe.mjs'
import {encounter5,config5} from './encounter5.mjs'
import {session5} from './session5.mjs'
import {gated5} from './priority5.mjs'
const mp=name=>import(pathToFileURL(resolve(process.env.MP_ROOT,'docs/content/meta-progression/'+name+'.mjs')))
const ks=await import(pathToFileURL(resolve(process.env.KS_ROOT,'docs/content/kitchen-story/priority4.mjs')))
const {heroes}=await mp('catalog')
const {learning4}=await mp('study4')
test('BD55 · MP52 read contract for bd-live-2 and KS47 window, isolated from storage',()=>{
 assert.equal(typeof learning4,'function')
 for(const x of common())for(const d of x.battles){
  const rs=receipts(x,d)
  const run='example',cfg=config5(rs[0],{run})
  const s=session5(cfg,{profile:'case'})
  assert.ok(cfg.party.every(id=>heroes.some(h=>h.id===id)))
  let window=ks.session(run,'off')
  const reference=encounter5(cfg)
  for(const [j,r] of rs.entries()){
   const {view}=reference.accept(r)
   const context={run,source:'commit',seq:j+1,window:view.turn,battle:cfg.battleId,turn:view.turn,
    step:d.start.phase,stage:d.stage,wins:d.stage-1,result:view.outcome,features:{},events:[],revealed:[],facts:[]}
   window=ks.deliver(window,context)
   const a=gated5(s,cfg,r,window,context,{rescue:view.outcome==='win'})
   assert.ok(a)
   if(view.outcome==='win')assert.equal(a.count,0)
   if(j===0||a.count||j===rs.length-1){
    const {bd,view:v}=JSON.parse(JSON.stringify(s.save('rev-'+j)))
    // Replicate only study4's public read checks, not its B01/B02 state machine.
    const host=dialogueBridge(bd.config,null,bd)
    assert.equal(host.status().fault,null)
    assert.equal(bd.config.campaignId,run)
    assert.ok(bd.config.liveEvents&&bd.config.battleId===v.battleId&&host.status().seq===v.seq)
    assert.deepEqual(bd.config.party,v.party)
    assert.ok(v.alive.every(id=>v.party.includes(id)))
    const item=s.offer(v)
    assert.deepEqual(host.next(v),item?.line??null)
    if(item)assert.ok(s.ack(item.token,v))
   }
   s.skip()
  }
 }
})
test('BD55 · real two-line Dashboard exchange across a clean resume or interruption',()=>{
 const x=common()[0],rs=receipts(x,x.battles[1])
 const cfg=config5(rs[0],{run:'display',seed:47})
 const profile='group',s=session5(cfg,{profile})
 for(const r of rs.slice(0,22)){assert.ok(s.accept(r));s.skip()}
 const a=s.accept(rs[22])
 assert.equal(a.count,2)
 const first=s.offer(a.view)
 assert.equal(first.line.speaker,'dashboard')
 function resume(){
  return session5(cfg,{profile,saved:JSON.parse(JSON.stringify(s.save('22'))),revision:'22'})
 }
 const cut=resume()
 assert.equal(cut.offer(a.view),null)
 assert.equal(cut.ack(first.token,a.view),false)
 assert.deepEqual(cut.heard().used,[])
 assert.ok(s.ack(first.token,a.view))
 const ok=resume(),reply=ok.offer(a.view)
 assert.equal(reply.line.speaker,'ember')
 assert.equal(ok.ack(first.token,a.view),false)
 assert.ok(ok.ack(reply.token,a.view))
 assert.equal(ok.heard().used.length,2)
 assert.equal(ok.offer(a.view),null)
 const paused=resume()
 paused.skip()
 assert.equal(paused.offer(a.view),null)
 assert.equal(paused.heard().used.length,1)
})
