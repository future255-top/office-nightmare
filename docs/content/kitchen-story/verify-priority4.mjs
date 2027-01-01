import test from 'node:test'
import assert from 'node:assert/strict'
import {api,path as p,combat as b,contracts,memory,bd} from './reference4.mjs'
import {session,deliver,closeLesson,speechPacket} from './priority4.mjs'
import {liveContext} from './live-tutor.mjs'
const {dialogueBridge}=await bd('safe')
test('Potvrdený úder B11 a živý príjem BD29 vrátane obnovy',()=>{
 const db=memory()
 const before=p.next(p.next(p.choose(p.next(p.startCampaign(undefined,contracts[1])),'Elixir',47)))
 const receipt=b.action(b.context(before.run),before.run.s,'u')
 const s=p.saveTurn(before,{...before.run,s:receipt.after})
 assert.ok(p.writeSave(db,s))
 const c=liveContext(api,db,s,null,{run:'r',seq:1,before,receipt})
 const packet=speechPacket(c,receipt,{seq:1,phase:1,maximum:before.run.s.boss,health:before.run.s.life})
 assert.ok(!JSON.stringify(packet).includes('pile'))
 const config={boss:'hydra',battleId:c.battle,campaignId:'r',party:c.team,seed:3,liveEvents:true,tutorial:true,timing:'adaptive'}
 for(const kind of ['emotion','critical','reward','tutor','dialogue']){
  const voice=dialogueBridge(config)
  const opt={voice,packet,[kind]:true}
  const choice=deliver(session('r'),{...c,facts:kind==='dialogue'?c.facts:['opening']},opt)
  assert.equal(voice.status().fault,null)
  assert.equal(choice.owner,({emotion:'story',critical:'notice'})[kind]??kind)
  assert.equal(voice.save().run.engine.log[0].blocked,kind!=='dialogue')
  assert.equal(deliver(choice,c,opt),choice)
  const again=dialogueBridge(config,null,voice.save())
  assert.deepEqual(again.status(),voice.status())
  if(kind==='tutor')assert.equal(closeLesson(choice,true).state.active,null)
 }
})
