import {createTutor,tick,bridge,dismiss} from './tutor.mjs'
import {assess,acknowledge} from './evidence4.mjs'

export function session(run,mode='first'){
 return {state:createTutor(run,mode),memory:null,voiceWindow:null,owner:null}
}
// One delivery transaction per confirmed revision. BD has its own sequential packet numbers.
export function deliver(last,c,{voice,packet,critical=false,emotion=false,reward=false,report}={}){
 if(!c||c.source!=='commit'||c.seq<=last.state.seq)return last
 if(packet&&(!voice||packet.battleId!==c.battle||packet.source!=='commit'||packet.turn!==c.turn))throw Error('dialogue context')
 const story=!!(emotion||c.storyBusy||c.story?.queue?.length||c.story?.decision||c.kitchen?.active||c.kitchen?.panel||packet?.scene)
 const higher=story?'story':critical?'notice':reward?'reward':c.lossAdvice?'loss':null
 const talking=!!(voice?.status().pending||c.dialogueBusy||last.voiceWindow===c.window)
 const a=assess(last.memory,{...c,storyBusy:story,dialogueBusy:!!higher||talking},report)
 const state=tick(last.state,a.context)
 const hint=bridge(state,a.context).hint
 const blocked=!!(higher||hint||c.spokenLesson||talking||state.used)
 if(higher||hint)voice?.skip()
 if(packet)voice.accept({...packet,scene:blocked})
 const spoken=!!voice?.status().pending&&!higher&&!hint
 const voiceWindow=spoken||c.dialogueBusy?c.window:last.voiceWindow
 const owner=higher??(hint?'tutor':spoken||c.dialogueBusy?'dialogue':null)
 return {state,memory:acknowledge(a.memory,a.context,hint),voiceWindow,owner,reason:a.reason}
}
export function closeLesson(s,skip=false){
 return s.owner==='tutor'?{...s,state:dismiss(s.state,skip),owner:null}:s
}
// A confirmed opening is an observation, even if the first player command ends turn one.
export function openingPacket(c,run){
 if(c.source!=='commit'||!['hydra','keeper'].includes(c.step)||c.turn!==1||
    c.features.keeperSwap||c.result!=='active'||run.s.turn!==1||run.s.b+1!==c.stage||
    JSON.stringify(run.s)!==JSON.stringify(run.entry))return null
 const s=run.s
 const board={maxBoss:s.boss,boss:s.boss,ward:s.ward,team:c.team.map((id,i)=>({
  id,hp:s.life[i],max:run.max[i],shield:s.sh[i]
 }))}
 return {source:'commit',model:c.stage,battleId:c.battle,turn:1,seq:1,phase:1,
  outcome:c.result,steps:[{confirmed:true,action:'open',before:board,after:board}]}
}
// Build BD29's public packet from a receipt, without forwarding combat internals.
export function speechPacket(c,receipt,{seq,phase,previousPhase,maximum,health}){
 if(c.source!=='commit'||!['hydra','keeper'].includes(c.step)||!receipt||!c.team||!c.battle)return null
 const board=s=>({maxBoss:maximum,boss:s.boss,ward:s.ward,team:c.team.map((id,i)=>({
  id,hp:s.life[i],max:health[i],shield:s.sh[i]
 }))})
 const action=receipt.id==='end'?'end':receipt.id.startsWith('!')?'ultimate':'card'
 return {source:'commit',model:c.stage,battleId:c.battle,turn:c.turn,seq,phase,previousPhase,
  outcome:c.result,steps:[{confirmed:true,action,actor:c.team[receipt.owner],
   before:board(receipt.before),after:board(receipt.after),
   recipes:receipt.combinations?.map(x=>x.id)??[]}]}
}
