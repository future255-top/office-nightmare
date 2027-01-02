import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {common} from './fixtures5.mjs'
import {lineage} from './encounter5.mjs'
export const external=(root,file)=>import(pathToFileURL(resolve(root,file+'.mjs')))
const api=f=>external(process.env.B11_ROOT,'v2/'+f)
export const [p,{memory},{meetingLines},{meetingRules,replayMeeting},{meetingAttempt},{simulateMeeting}]=await Promise.all(
 ['campaign/path','campaign/inbox-fixtures','campaign/meeting-lines','live/meeting-rules','campaign/meeting-opening','campaign/meeting-fixtures'].map(api))
export const recipes=(await api('live/combo-data')).default
export const rooms=()=>common().map(t=>t.second)
export function start(room,team,seed=room.run.seed){
 const gear=p.previewKitchen(room,team)
 if(!gear)throw Error('Unavailable team '+team)
 return {...meetingAttempt({...room,run:{...room.run,seed}},gear),difficulty:room.difficulty}
}
// Isolated rules below. The campaign runner uses readCommit instead.
export function frame(room,entry,moves=[],attempt=0){
 const {battle,difficulty,seed,aid}=entry
 return {...replayMeeting(battle,difficulty,seed,moves,aid),attempt,aid}
}
export function local(room,before,after,offset){
 return {stage:7,recipes,confirmed:true,source:'commit',offset,campaignNo:room.campaignNo,contract:room.difficulty,
  lineage:lineage(room),before,after,move:after.last?.move??null,discoveries:[...new Set([...room.discoveries,...after.found])]}
}
export function isolated(room,start,moves){
 let prev=null
 return Array.from({length:moves.length+1},(_,i)=>{
  const next=frame(room,start,moves.slice(0,i))
  const r=local(room,prev,next,i)
  prev=next
  return r
 })
}
