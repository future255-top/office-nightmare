// Node 24, after route5.mjs. Only B11 memory stores. No production writes.
import assert from 'node:assert/strict'
import {p,memory,rooms,meetingLines,recipes} from './fixtures6.mjs'
import {readCommit,config5} from './encounter5.mjs'
import {routeVoice} from './priority6.mjs'
import {channel6} from './channel6.mjs'
const mode=process.argv[2]??'compare'
if(!['on','off','compare'].includes(mode))throw Error('on | off | compare')
const room=rooms()[1],{team,line}=meetingLines[1]
function play(enabled){
 const db=memory(room),choice=p.commitKitchen(db,room,['team',team,{}])
 let state=p.confirmMeeting(db,choice),voice,cfg,lock
 const frames=[],speech=[]
 for(const [index,move] of [null,...line].entries()){
  const prior=state
  if(move)state=p.commitMeeting(db,prior,move)
  assert.ok(state)
  if(enabled){
   const r=readCommit(p,db,{source:'commit',stage:7,prior,state,move,recipes})
   assert.ok(r)
   if(!move){
    cfg=config5(r,{run:'demo',seed:47})
    voice=channel6(cfg,{profile:'example',slot:1})
   }
   // The demo supplies synthetic host IDs, never writes them to the campaign.
   const h={slot:1,campaignId:cfg.campaignId,battleId:cfg.battleId,attempt:cfg.engineAttempt,
    offset:r.offset,revision:index+1,eventId:'demo-'+index}
   const context={window:cfg.battleId+'/'+r.after.battle.heroes.turn,revision:h.revision,
    confirmed:true,owner:'quiet',rescue:state.phase==='free7'}
   const result=routeVoice({accept:(receipt,block)=>voice.accept(receipt,h,block)},r,context,lock)
   assert.ok(result)
   lock=result.lock
   const {view,count}=result.a
   for(let j=0;j<count;j++){
    const item=voice.offer(h,view)
    assert.ok(item&&voice.ack(h,item.token,view))
    speech.push([view.turn,item.line.speaker,item.line.text])
   }
   if(index===4)voice=channel6(cfg,{profile:'example',slot:1,current:h,saved:structuredClone(voice.save(h))})
   assert.ok(voice)
  }
  frames.push(JSON.stringify([p.currentMeeting(state),db.getItem(p.checkpoint)]))
 }
 assert.equal(state.phase,'free7')
 assert.deepEqual(p.readSave(db),state)
 if(enabled)assert.ok(speech.length)
 console.log(enabled?'on':'off',speech,frames.length,state.phase)
 return frames
}
if(mode==='compare'){
 assert.deepEqual(play(false),play(true))
 console.log('B07 · rovnaký výsledok aj všetky medzikroky')
}else play(mode==='on')
