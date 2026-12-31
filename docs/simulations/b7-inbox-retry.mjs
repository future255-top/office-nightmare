// B7.2e · Only decisions survive a reload. B5 keeps the paid opening,
// B7 owns the current hand and derives the outcome from real moves.
import {isDeepStrictEqual as same} from 'node:util'
import {stepAttempt,reviseAttempt,readPause} from './b5/retry.mjs'
import {inboxOpening,rewardFor,startInbox} from './b7-inbox-entry.mjs'
import {inboxBattle,stepInboxFight} from './b7-inbox.mjs'

export const rules='B7.2e/inbox-attempts/model/1'
export const visitRules='B7.2e1/inbox-attempts/model/1'
const visits=['menu','challenges','select','resume']

function fields(value,...keys){
 if(!value||typeof value!=='object'||Array.isArray(value)||!same(Object.keys(value).sort(),keys.sort()))
  throw Error('Neplatné polia záznamu Inboxu')
}
function required(step){
 if(!step.result)throw Error('B5 · '+step.reason)
 return step
}

function choices(state,ticket,team){
 return required(reviseAttempt(state,{type:'options',ticket,team})).result.options
}

function change(state,event,type){
 fields(event,'type','ticket','team','reward')
 if(event.type!=='revise')throw Error('Neplatná zmena voľby')
 const {ticket,team,reward}=event
 const found=choices(state,ticket,team).find(({order})=>same(rewardFor(order),reward))
 if(!found)throw Error('Neplatná odmena po Keeperovi')
 return required(reviseAttempt(state,{type,ticket,team,order:found.order}))
}

function replay(record){
 fields(record,'rules','entry','events')
 if(![rules,visitRules].includes(record.rules)||!Array.isArray(record.events))throw Error('Neplatná verzia alebo udalosti Inboxu')
 const start=startInbox(record.entry)
 let state=start.attempt,ticket=start.ticket
 const attempts=[]
 function begin(opening){
  const initial=inboxBattle(opening)
  attempts.push({initial,steps:[],final:initial})
 }
 begin(start)
 for(const event of record.events){
  if(!ticket)throw Error('Inbox bol porazený')
  let next
  if(event?.type==='play'){
   fields(event,'type','ticket','from','moves')
   const run=attempts.at(-1)
   if(state.phase!=='active'||!same(ticket,event.ticket)||event.from!==run.steps.length)
    throw Error('Neaktuálny pokus alebo poradie akcií')
   if(!Array.isArray(event.moves)||!event.moves.length)throw Error('Chýbajú akcie')
   for(const move of event.moves){
    const step=stepInboxFight(run.final,move)
    run.steps.push(step)
    run.final=step.state
   }
   const {outcome}=run.final
   if(outcome==='active')continue
   if(outcome==='win'){
    // Keep both existing log formats at their original stopping point.
    // Close the log without posting a third win, rescue or reward here.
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
  if(state.phase==='active')begin(inboxOpening(next.result))
 }
 return {state,ticket,attempts,route:start.route}
}

export function replayInboxAttempts(record){
 const {state,ticket,attempts}=replay(record)
 const result={phase:ticket?state.phase:'victory-pending',economy:state.economy,ticket,attempts}
 if(record.rules===visitRules)result.pause=state.phase==='active'?null:readPause(state)
 return result
}

export function inboxRewardsAfterLoss(record,ticket,team){
 const {state}=replay(record)
 return choices(state,ticket,team).map(({order})=>rewardFor(order))
}

export function previewInboxChange(record,decision){
 const {state}=replay(record)
 return inboxBattle(inboxOpening(change(state,decision,'preview').result))
}

// B7.2f · Always derive the paid attempt and the actual survivors together.
// The final play ticket has already been checked by replay. No replacement
// ledger or supplied HP can enter the settlement, even on a reload.
export function settleInbox(record){
 const {state,ticket,attempts,route}=replay(record)
 const final=attempts.at(-1).final
 if(ticket!==null||final.outcome!=='win')throw Error('Chýba výhra nad Inboxom')
 const life=final.heroes.team.map(h=>h.hp)
 const rescued=route[2]
 const won=required(stepAttempt(state,{type:'win',ticket:record.events.at(-1).ticket},{life,rescued}))
 return {economy:won.state.economy,route,rescued,recovery:won.result.recovery}
}
