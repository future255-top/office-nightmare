// Helpers for deterministic campaign tests. Every transition obtains its
// ticket from replay, including the first play after a visit or a draw.
import {queryEntry,toTurn19,endings} from './b7-query-endings.mjs'
import {rules,replayQueryAttempts as read} from './b7-query-retry.mjs'

export const queryLog=(entry=queryEntry())=>({rules,entry,events:[]})
export function append(log,type,data={}){
 const {ticket}=read(log)
 return {...log,events:[...log.events,{type,ticket,...data}]}
}
export function play(log,moves){
 return append(log,'play',{from:read(log).attempts.at(-1).steps.length,moves})
}
export const finish=(log,result)=>play(log,toTurn19.concat(endings[result]))
