// Helpers for deterministic campaign tests. Every transition obtains its
// ticket from replay, including the first play after a visit or a draw.
import {endingEntry,toTurn21,endings} from './b7-auditor-endings.mjs'
import {rules,replayAuditorAttempts as read} from './b7-auditor-retry.mjs'

export const auditorLog=(entry=endingEntry())=>({rules,entry,events:[]})
export function append(log,type,data={}){
 const {ticket}=read(log)
 return {...log,events:[...log.events,{type,ticket,...data}]}
}
export function play(log,moves){
 return append(log,'play',{from:read(log).attempts.at(-1).steps.length,moves})
}
export const finish=(log,result)=>play(log,toTurn21.concat(endings[result]))
