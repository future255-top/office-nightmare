import {bd} from './reference4.mjs'
const {dialogueBridge}=await bd('safe')
import {session,deliver,closeLesson,openingPacket,speechPacket} from './priority4.mjs'
import {beats} from './first-half-hour.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {api,path as p,combat as b,contracts,rescuable,hydraSteps,memory} from './reference4.mjs'
import {liveContext,applyLive} from './live-tutor.mjs'
import {createTutor,restoreTutor,dismiss} from './tutor.mjs'
// Winning inputs from v2/campaign/test-inbox-opening.mjs, never used by the tutor.
const lines=[
 'v d r h w end !2 a end r h v w p end u a end r h p v w end a u',
 'v d r h w end p !0 end v1 w u end p g r d a end u a end g d r p a end w v a end r g d h end a h end',
 'v d r h w end p !0 end v1 w u end p g r d a end u a end g d r p a end w v2 a end r g d h end w u'
]

test('B11.6a · skutočné potvrdené kroky na 21 trasách',()=>{
 for(const [i,d] of contracts.entries())for(const first of rescuable){
  const db=memory(),run='r'+i+first,seen=new Set(),hints=new Set()
  let joint=session(run)
  const windows=new Set()
  let voice,prior,starts=0
  let s=p.startCampaign(undefined,d),prev,state=createTutor(run),seq=0
  function commit(value,receipt){
   assert.ok(p.writeSave(db,value))
   const meta={run,seq:++seq,receipt,before:s}
   const c=liveContext(api,db,value,prev,meta)
   assert.ok(c,value.phase)
   assert.ok(!/pile|rng|route|hand":/.test(JSON.stringify(c)))
   let packet
   if(['hydra','keeper'].includes(c.step)&&!c.features.keeperSwap){
    if(!voice){
     packet=openingPacket(c,value.run)
     assert.ok(packet)
     starts++
     voice=dialogueBridge({campaignId:run,battleId:c.battle,boss:c.step,party:c.team,
      seed:value.run.seed,liveEvents:true,tutorial:true},prior)
    }else if(receipt){
     packet=speechPacket(c,receipt,{seq:voice.status().seq+1,phase:value.run.s.late?2:1,
      previousPhase:s.run.s.late?2:1,maximum:value.run.entry.boss,health:value.run.max})
    }
   }
   joint=deliver(joint,c,{voice,packet})
   if(voice){
    assert.equal(voice.status().fault,null)
    if(packet)assert.equal(voice.status().seq,packet.seq)
    if(joint.owner==='dialogue')voice.skip()
    else assert.equal(voice.status().pending,0)
    if(c.storyBusy){prior=voice.memory();voice=null}
   }
   if(joint.owner==='tutor'){
    assert.ok(!windows.has(c.window));windows.add(c.window)
    joint=closeLesson(joint)
   }
   joint=JSON.parse(JSON.stringify(joint))
   joint.state=restoreTutor(JSON.stringify(joint.state),run)
   assert.equal(deliver(joint,c),joint)
   state=applyLive(state,c)
   if(receipt?.combinations?.some(x=>x.energy)&&s.phase==='keeper')assert.ok(state.unlocked.includes('refund'))
   if(c.storyBusy)assert.equal(state.active,null)
   if(state.active){
    if(c.step==='hydra'&&c.turn===1)assert.equal(state.active.id,'hand')
    if(c.step==='prize1')assert.equal(state.active.id,'reward')
    assert.ok(!hints.has(c.window));hints.add(c.window)
    state=dismiss(state)
   }
   state=restoreTutor(JSON.stringify(state),run)
   seen.add(c.step);prev=c;s=value
  }
  const fight=list=>{
   const step=s.phase
   for(const op of list){
    if(step!==s.phase)break
    const receipt=b.action(b.context(s.run),s.run.s,op.startsWith('v')?'v':op,op.startsWith('v')?Number(op[1]??0):0)
    assert.ok(receipt)
    const next=p.saveTurn(s,{...s.run,s:receipt.after})
    assert.equal(liveContext(api,db,next,prev,{run,seq:seq+1}),null)
    commit(next,receipt)
   }
   while(p.films.includes(s.phase))commit(p.next(s))
  }
  commit(s);commit(p.next(s));commit(p.choose(s,first,47));commit(p.next(s));commit(p.next(s))
  fight([...hydraSteps,'d'])
  assert.equal(s.phase,'prize1')
  commit(p.commitReward(s,0,{kind:'II',key:i?'v':'a'}));commit(p.next(s))
  assert.ok(prev.features.keeperSwap)
  const alternate=memory()
  assert.ok(p.writeSave(alternate,s))
  const exchanged=p.confirmOpening(alternate,s,0)
  const changed=liveContext(api,alternate,exchanged,prev,{run,seq:seq+1})
  assert.equal(changed.features.keeperSwap,false)
  assert.equal(changed.window,prev.window)
  assert.ok(openingPacket(changed,exchanged.run))
  assert.equal(p.confirmOpening(alternate,exchanged,1),null)
  commit(p.confirmOpening(db,s,null));assert.ok(!prev.features.keeperSwap)
  fight(lines[i].split(' '))
  assert.equal(s.phase,'prize2')
  commit(p.commitReward(s,0,{kind:'II',key:'C'}))
  assert.equal(prev.available.length,5)
  commit(p.confirmInbox(db,s,p.inboxTeams(s)[0]))
  assert.equal(prev.announcement,'Duplicitné správy')
  assert.equal(prev.team.length,3)
  assert.equal(starts,2)
  assert.deepEqual([...seen],[...new Set(beats.map(x=>x.step))])
  for(const id of ['hand','charge','reward','fourth','mulligan','phase','party','equip','passive','pair'])assert.ok(state.unlocked.includes(id),id)
 }
})
test('Skutočný objav v úvode ostane bez nápovedy na ďalšiu kartu',()=>{
 const db=memory()
 let s=p.next(p.next(p.choose(p.next(p.startCampaign(undefined,contracts[1])),'Elixir',6))),c
 for(const [i,k] of ['r','d'].entries()){
  const before=s,receipt=b.action(b.context(s.run),s.run.s,k)
  s=p.saveTurn(s,{...s.run,s:receipt.after})
  assert.ok(p.writeSave(db,s))
  c=liveContext(api,db,s,c,{run:'x',seq:i+1,before,receipt})
 }
 assert.ok(c.events.some(e=>e.type==='pairEnergy'))
 assert.deepEqual(Object.keys(c.discoveries),['1'])
 assert.ok(!applyLive(createTutor('x'),c).unlocked.includes('pair'))
})
test('B11 · tri prehry a potvrdená pomoc na každej zmluve',()=>{
 for(const d of contracts){
  const db=memory(),run='loss'+d
  let s=p.next(p.next(p.choose(p.next(p.startCampaign(undefined,d)),'Oracle',47)))
  let seq=0,previous,joint=session(run)
  const save=()=>{
   assert.ok(p.writeSave(db,s))
   const c=liveContext(api,db,s,previous,{run,seq:++seq})
   assert.ok(c)
   joint=deliver(joint,c)
   previous=c
   return c
  }
  for(let n=1;n<=3;n++){
   while(b.outcome(s.run.s)==='active'){
    const receipt=b.action(b.context(s.run),s.run.s,'end')
    s=p.saveTurn(s,{...s.run,s:receipt.after})
   }
   const loss=save()
   assert.equal(loss.result,'loss')
   assert.equal(joint.reason,n>1?'repeatLoss':'loss')
   assert.equal(joint.owner,null)
   s=p.saveTurn(s,b.retryRun(s.run,s.pool))
   const again=save()
   assert.notEqual(loss.battle,again.battle)
   assert.equal(again.aid,s.run.aid)
   assert.equal(again.difficulty,d)
   assert.ok(joint.state.unlocked.includes('aid'))
   if(n>1)assert.equal(joint.reason,'helpApplied')
   assert.equal(joint.memory.losses,n)
  }
 }
})
test('Okamžité odovzdanie prvého ťahu zachová začiatok BD29',()=>{
 const db=memory(),run='pass'
 const s=p.next(p.next(p.choose(p.next(p.startCampaign(undefined,contracts[1])),'Hex',47)))
 assert.ok(p.writeSave(db,s))
 const c=liveContext(api,db,s,null,{run,seq:1})
 const voice=dialogueBridge({campaignId:run,battleId:c.battle,boss:c.step,party:c.team,seed:47,liveEvents:true})
 const first=deliver(session(run),c,{voice,packet:openingPacket(c,s.run)})
 const receipt=b.action(b.context(s.run),s.run.s,'end')
 const t=p.saveTurn(s,{...s.run,s:receipt.after})
 assert.ok(p.writeSave(db,t))
 const d=liveContext(api,db,t,c,{run,seq:2,before:s,receipt})
 assert.equal(d.turn,2)
 const packet=speechPacket(d,receipt,{seq:2,phase:1,maximum:s.run.entry.boss,health:s.run.max})
 deliver(first,d,{voice,packet})
 assert.equal(voice.status().seq,2)
 assert.equal(voice.status().fault,null)
})
