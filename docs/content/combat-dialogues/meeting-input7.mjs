import {readCommit} from './encounter5.mjs'
// For an already committed slot pair. Never runs the command again.
export function meetingInput7(path,prior,state,action){
 try{
  const [op,move]=action
  if(op==='confirmMeeting'){
   if(action.length!==1||prior?.phase!=='room2'||state.phase!=='meetingOpening'||
      JSON.stringify({...prior,phase:'meetingOpening'})!==JSON.stringify(state))return null
  }else if(op==='commitMeeting'){
   if(action.length!==2||!Array.isArray(move))return null
   if(state.phase==='meetingDone'&&(!path.meetingClaim(prior)?.previous||
     JSON.stringify(path.meetingClaim(prior).previous)!==JSON.stringify(path.meetingClaim(state)?.confirmed)))return null
  }else return null
  const value=JSON.stringify(state),storage={getItem:k=>k===path.checkpoint?value:null}
  const r=readCommit(path,storage,{source:'commit',stage:7,prior,state,move})
  return r&&state.phase==='meetingDone'&&r.after.battle.outcome!=='win'?null:r
 }catch{return null}
}
