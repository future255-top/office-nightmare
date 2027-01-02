import test from 'node:test'
import assert from 'node:assert/strict'
import {api,bd,combat} from './reference4.mjs'
import {route} from './route5.mjs'
import {journal,nextText,respond} from './journal5.mjs'
import {project,dispatch,withBD,skipMissing} from './flow5.mjs'
const {clientConfig,clientBridge}=await bd('client')
test('KS58 · BD42 na živom vstupe Hydry, izolovaná kolízia a chýbajúci film',()=>{
 let j=journal('ks58'),checked=false
 route(1,'Elixir',x=>{
  const before=JSON.stringify(x.p)
  j=project(api,j,x)
  assert.equal(project(api,j,x),j)
  if(x.event.phase==='hydra'&&!checked){
   checked=true
   assert.equal(dispatch(j).owner,'lesson')
   const ctx=combat.context(x.p.run)
   const cfg=clientConfig(x.p,ctx,{profile:'ks',timing:'salient',tutorial:true})
   for(const [channels,winner] of [[{emotion:true,notice:true},'story'],[{notice:true},'notice'],[{reward:true},'reward'],[{},'lesson']]){
    const b=clientBridge(cfg)
    const {result,choice}=withBD(j,b,{source:'commit',written:true,kind:'start',seq:1,battleId:cfg.battleId,prior:x.p,current:x.p,ctx},channels)
    assert.equal(choice.owner,winner)
    assert.equal(result.count,0)
    assert.equal(b.status().fault,null)
    assert.equal(result.packet.scene,true)
   }
  }
  while(nextText(j)){
   const t=nextText(j)
   if(t.kind==='story'){
    assert.equal(dispatch(j).film,null)
    j=skipMissing(j)
   }else j=respond(j,t.status==='available'?'offer':'next')
  }
  assert.equal(JSON.stringify(x.p),before)
 },'inboxOpening')
 assert.ok(checked)
})
