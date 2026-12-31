// B5 owns retry tickets, visits and the paid opening. B7 replays only
// decisions. The attempt counter changes on a retry, revision or draw.
import {isDeepStrictEqual as same} from 'node:util'
import {stepAttempt,readPause} from './b5/retry.mjs'

const visits=['menu','challenges','select','resume']

export function fields(value,...keys){
 if(!value||typeof value!=='object'||Array.isArray(value)||!same(Object.keys(value).sort(),keys.sort()))
  throw Error('Neplatné polia záznamu pokusov')
}
export function required(step){
 if(!step.result)throw Error('B5 · '+step.reason)
 return step
}

function replay(record,{startEntry,battle,openingFor,advance,change,rules,visitRules}){
 fields(record,'rules','entry','events')
 if(typeof record.rules!=='string'||![rules,visitRules].includes(record.rules)||!Array.isArray(record.events))throw Error('Neplatná verzia alebo udalosti boja')
 const start=startEntry(record.entry)
 let state=start.attempt,ticket=start.ticket
 const attempts=[]
 function begin(opening){
  const initial=battle(opening)
  attempts.push({initial,steps:[],final:initial})
 }
 begin(start)
 for(const event of record.events){
  if(!ticket)throw Error('Boss bol porazený')
  let next
  if(event?.type==='play'){
   fields(event,'type','ticket','from','moves')
   const run=attempts.at(-1)
   if(state.phase!=='active'||!same(ticket,event.ticket)||event.from!==run.steps.length)
    throw Error('Neaktuálny pokus alebo poradie akcií')
   if(!Array.isArray(event.moves)||!event.moves.length)throw Error('Chýbajú akcie')
   for(const move of event.moves){
    const step=advance(run.final,move)
    run.steps.push(step)
    run.final=step.state
   }
   const {outcome}=run.final
   if(outcome==='active')continue
   if(outcome==='win'){
    // Separate settlement reconstructs the final winning attempt.
    ticket=null
    continue
   }
   next=required(stepAttempt(state,{type:outcome,ticket}))
  }else if(event?.type==='retry'||(record.rules===visitRules&&visits.includes(event?.type))){
   // Only the B5 navigation commands may pass through alongside retry.
   // Loss, draw and win always come from the simulated moves above.
   fields(event,'type','ticket',...(event.type==='select'?['boss']:[]))
   next=required(stepAttempt(state,event))
  }else{
   next=change(state,event,'confirm')
  }
  state=next.state
  ticket=next.result.ticket
  // Only a draw or an explicit restart opens a new fight. Map the original
  // physical slots to the paid deck before deriving the new announcement.
  if(state.phase==='active')begin(openingFor(next.result))
 }
 return {state,ticket,attempts,route:start.route}
}

function view(record,config){
 const {state,ticket,attempts}=replay(record,config)
 const result={phase:ticket?state.phase:'victory-pending',economy:state.economy,ticket,attempts}
 if(record.rules===config.visitRules)result.pause=state.phase==='active'?null:readPause(state)
 return result
}

export function modelAttempts(config){
 return {replay:record=>replay(record,config),read:record=>view(record,config),
  settle:record=>settle(record,config)}
}

// B7.2f · Always derive the paid attempt and the actual survivors together.
// The final play ticket has already been checked by replay. No replacement
// ledger or supplied HP can enter the settlement, even on a reload.
function settle(record,config){
 const {state,ticket,attempts,route}=replay(record,config)
 const final=attempts.at(-1).final
 if(ticket!==null||final.outcome!=='win')throw Error('Chýba víťazný pokus')
 const life=final.heroes.team.map(h=>h.hp)
 const rescued=route[state.entry.battle.boss-1]
 const won=required(stepAttempt(state,{type:'win',ticket:record.events.at(-1).ticket},{life,rescued}))
 return {economy:won.state.economy,route,rescued,recovery:won.result.recovery}
}
