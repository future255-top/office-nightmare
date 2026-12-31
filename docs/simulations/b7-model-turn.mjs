// One optional action, then the actual response. Keep the drawn hand private.
// A forecast never authorizes a move. Replay owns both phase and legality.
import {isDeepStrictEqual as same} from 'node:util'
import {fields} from './b7-model-attempts.mjs'
import {projectTurn} from './b7-model-forecast.mjs'

export function comparisons({advance,intent,moves,cost,details}){
 function forecast(s,move){
  return projectTurn(s,move,advance,intent,(ready,after,r,first)=>({
   ...details(ready,after,r,first),
   energyAfterAction:ready.heroes.energy,
   next:after.outcome==='active'?{energy:after.heroes.energy,handSize:after.heroes.hand.length}:null
  }))
 }
 function compare(s){
  const baseline=forecast(s)
  const choices=moves(s).map(move=>{
   const f=forecast(s,move)
   const next=f.next&&baseline.next
   return {forecast:f,cost:cost(s,move[0]),
    hpDelta:f.team.map((t,i)=>t.hp-baseline.team[i].hp),
    bossDamageDelta:baseline.boss-f.boss,
    handDelta:next?f.next.handSize-baseline.next.handSize:null,
    energyDelta:next?f.next.energy-baseline.next.energy:null}
  })
  return {baseline,choices}
 }
 return {forecast,compare}
}

function cursorFor(record,ticket){
 const played=record.events.flatMap(e=>e.type==='play'&&same(e.ticket,ticket)?e.moves:[])
 return structuredClone({ticket,played})
}
export function decisions(read,compare){
 function turn(record){
  const {phase,ticket,attempts}=read(record)
  if(phase!=='active')return {phase,cursor:null,baseline:null,choices:[]}
  return {phase,cursor:cursorFor(record,ticket),...compare(attempts.at(-1).final)}
 }
 function confirm(record,cursor,move){
  fields(cursor,'ticket','played')
  const {ticket,played}=cursor
  if(!same(cursor,cursorFor(record,ticket)))throw Error('Neaktuálna história rozhodnutí')
  const event={type:'play',ticket,from:played.length,moves:[move]}
  const next=structuredClone({...record,events:[...record.events,event]})
  read(next)
  return next
 }
 return {turn,confirm}
}
