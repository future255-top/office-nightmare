// Fixtures use the external campaign's own reference lines.
import {engine} from './sources5.mjs'
import {api,P,act,path,at,command,state,memory,load,save,contracts,frame} from './exercise5.mjs'
export {api,P,act,path,at,command,state,memory,load,save,contracts,frame}
export const {meetingLines}=await engine('campaign/meeting-lines')
export const {simulateMeeting}=await engine('campaign/meeting-fixtures')
export const open=['confirmMeeting']
export const play=m=>['commitMeeting',m]
export const team=ids=>['commitKitchen',['team',ids,{}]]
export const pick=choice=>['commitMeetingReward',choice]
export const cloneJSON=x=>JSON.parse(JSON.stringify(x))
export async function begin(i,slot=1,db=at('room2',i)){
 const t=meetingLines[i].team
 if(P.kitchenState(path(await db.read(),slot)).team.join()!==t.join())await act(db,team(t),slot)
 await act(db,open,slot)
 return db
}
export async function back(db,slot=1){
 const plan=await api.preview(db,slot),cmd=command(await db.read(),slot)
 await api.confirm(db,cmd,plan,true)
 return path(await db.read(),slot)
}
export async function finish(db,line,slot=1){
 for(const move of line)await act(db,play(move),slot)
 return path(await db.read(),slot)
}
