// Helpers for deterministic campaign tests. Every transition obtains its
// ticket from replay, including the first play after a visit or a draw.
import {endingEntry,toTurn15,endings} from './b7-meeting-endings.mjs'
import {rules,replayMeetingAttempts as read} from './b7-meeting-retry.mjs'

export const meetingLog=(entry=endingEntry())=>({rules,entry,events:[]})
export function append(log,type,data={}){
 const {ticket}=read(log)
 return {...log,events:[...log.events,{type,ticket,...data}]}
}
export function play(log,moves){
 return append(log,'play',{from:read(log).attempts.at(-1).steps.length,moves})
}
export const finish=(log,result)=>play(log,toTurn15.concat(endings[result]))
