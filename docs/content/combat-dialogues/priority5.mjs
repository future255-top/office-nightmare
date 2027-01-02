import {project5} from './encounter5.mjs'
// Ask KS47 exactly once without passing a voice or packet. Host owns global windows.
// An invalid or late decision is a reason for silence, not a reason to block gameplay.
export function quiet5(ks,c,cfg,view,flags={}){
 if(flags.film||flags.mandatory||flags.rescue||flags.paused||flags.resumed)return true
 const t=ks?.state
 if(!t||!c||c.source!=='commit'||c.run!==cfg.campaignId||c.run!==t.run||
    t.seq!==c.seq||t.window!==c.window||c.battle!==cfg.battleId||t.battle!==c.battle||
    c.stage!==cfg.stage||c.turn!==view.turn||t.turn!==c.turn||c.result!==view.outcome)return true
 return !!(ks.owner||t.used||t.active||ks.voiceWindow===c.window||c.spokenLesson||
  c.storyBusy||c.dialogueBusy||c.lossAdvice||c.kitchen?.active||c.kitchen?.panel)
}
export function gated5(receiver,cfg,r,ks,c,flags){
 if(r?.source!=='commit'||!r.confirmed)return null
 let blocked=true
 try{
  blocked=quiet5(ks,c,cfg,project5(cfg,r).view,flags)
 }catch{}
 return receiver.accept(r,blocked)
}
