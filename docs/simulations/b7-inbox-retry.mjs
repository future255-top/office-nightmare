// B7.2e · Only decisions survive a reload. B5 keeps the paid opening,
// B7 owns the current hand and derives the outcome from real moves.
import {isDeepStrictEqual as same} from 'node:util'
import {stepAttempt,reviseAttempt} from './b5/retry.mjs'
import {inboxOpening,rewardFor,startInbox} from './b7-inbox-entry.mjs'
import {inboxBattle,stepInboxFight} from './b7-inbox.mjs'

export const rules='B7.2e/inbox-attempts/model/1'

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
 if(record.rules!==rules||!Array.isArray(record.events))throw Error('Neplatná verzia alebo udalosti Inboxu')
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
    // B7.2f will settle the victory once, with the actual survivors.
    // Close the log without posting a third win, rescue or reward here.
    ticket=null
    continue
   }
   next=required(stepAttempt(state,{type:outcome,ticket}))
  }else if(event?.type==='retry'){
   fields(event,'type','ticket')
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
 return {state,ticket,attempts}
}

export function replayInboxAttempts(record){
 const {state,ticket,attempts}=replay(record)
 return {phase:ticket?state.phase:'victory-pending',economy:state.economy,ticket,attempts}
}

export function inboxRewardsAfterLoss(record,ticket,team){
 const {state}=replay(record)
 return choices(state,ticket,team).map(({order})=>rewardFor(order))
}

export function previewInboxChange(record,decision){
 const {state}=replay(record)
 return inboxBattle(inboxOpening(change(state,decision,'preview').result))
}
