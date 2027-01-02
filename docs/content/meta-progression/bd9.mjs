import {check} from './catalog.mjs'
import {dialogueId,dialogueMode} from './contracts.mjs'
import {keys} from './campaign.mjs'
import {submit} from './autosave.mjs'
const config=(state,seed,attempt,mode)=>({
 boss:dialogueId(state.battle.boss),party:[...state.team],seed,attempt,mode:dialogueMode(mode),
 battleId:state.run+'/'+state.battle.id+'/'+state.battle.boss
})
export function beginDialogue(B,state,{seed,attempt=1,mode='campaign'},previous=null){
 const history=previous?B.restoreDialogue(previous.saved,previous.saved.config.battleId).history():[]
 const run=B.startDialogue(config(state,seed,attempt,mode),history)
 return {saved:run.save(),last:[]}
}
export function bd9(B){
 return {dialogue:(x,s)=>{
   keys(x,['saved','last'])
   const {saved,last}=x
   const c=saved.config
   if(s.battle){
     const wanted=config(s,c.seed,c.attempt,'campaign')
     check(c.battleId===wanted.battleId&&c.boss===wanted.boss&&c.party.join()===s.team.join()&&c.mode===wanted.mode)
   }else check(saved.state.ended)
   B.restoreDialogue(saved,c.battleId)
   const replay=B.startDialogue(c,saved.initial)
   let lines=[]
   for(const f of saved.log){
     const now=replay.advance(f)
     if(now.length)lines=now
   }
   return JSON.stringify(last)===JSON.stringify(lines)
 }}
}
// Can be called inside a confirmed battle transition to commit both changes at once.
export function advanceDialogue(B,state,frame){
 const x=state.dialogue
 const run=B.restoreDialogue(x.saved,frame.battleId)
 const output=run.advance(frame)
 x.saved=run.save()
 if(output.length)x.last=structuredClone(output)
 return output
}
export function dialogueStep(db,cmd,frame,B,codecs){
 return submit(db,{...cmd,kind:'dialogue'},state=>({state,output:advanceDialogue(B,state,frame)}),
   {...codecs,...bd9(B)})
}
