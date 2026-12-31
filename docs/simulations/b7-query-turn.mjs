// A B7.4e record remains the only source of truth. This short-lived cursor
// covers the active attempt's decisions, independent of event batching.
import {isDeepStrictEqual as same} from 'node:util'
import {fields} from './b7-model-attempts.mjs'
import {replayQueryAttempts} from './b7-query-retry.mjs'
import {compareQuery} from './b7-query-options.mjs'

const history=(record,ticket)=>record.events.flatMap(event=>
 event.type==='play'&&same(event.ticket,ticket)?event.moves:[])

export function queryTurn(record){
 const {phase,ticket,attempts}=replayQueryAttempts(record)
 if(phase!=='active')return {phase,cursor:null,baseline:null,choices:[]}
 const cursor=structuredClone({ticket,played:history(record,ticket)})
 return {phase,cursor,...compareQuery(attempts.at(-1).final)}
}

// A ticket plus a step count alone cannot identify divergent continuations
// of one save. Match the decisions before appending a single command.
// The original replay checks phase, ticket, offset, target and actual cost.
export function confirmQueryMove(record,cursor,move){
 fields(cursor,'ticket','played')
 const {ticket,played}=cursor
 if(!same(played,history(record,ticket)))throw Error('Neaktuálna história rozhodnutí')
 const event={type:'play',ticket,from:played.length,moves:[move]}
 const next=structuredClone({...record,events:[...record.events,event]})
 replayQueryAttempts(next)
 return next
}
