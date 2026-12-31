// Helpers for deterministic campaign tests. Every transition obtains its
// ticket from replay, including the first play after a visit or a draw.
import {dashboardEntry,toTurn11,endings} from './b7-dashboard-fixture.mjs'
import {rules,replayDashboardAttempts as read} from './b7-dashboard-retry.mjs'

export const dashboardLog=(entry=dashboardEntry())=>({rules,entry,events:[]})
export function append(log,type,data={}){
 const {ticket}=read(log)
 return {...log,events:[...log.events,{type,ticket,...data}]}
}
export function play(log,moves){
 return append(log,'play',{from:read(log).attempts.at(-1).steps.length,moves})
}
export const finish=(log,result)=>play(log,toTurn11.concat(endings[result]))
