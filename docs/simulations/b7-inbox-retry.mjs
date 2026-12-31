// B7.2e · Only decisions survive a reload. B5 keeps the paid opening,
// B7 owns the current hand and derives the outcome from real moves.
import {modelAttempts,fields,required} from './b7-model-attempts.mjs'
import {isDeepStrictEqual as same} from 'node:util'
import {stepAttempt,reviseAttempt} from './b5/retry.mjs'
import {inboxOpening,rewardFor,startInbox} from './b7-inbox-entry.mjs'
import {inboxBattle,stepInboxFight} from './b7-inbox.mjs'

export const rules='B7.2e/inbox-attempts/model/1'
export const visitRules='B7.2e1/inbox-attempts/model/1'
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

const {replay,read}=modelAttempts({rules,visitRules,startEntry:startInbox,
 battle:inboxBattle,openingFor:inboxOpening,advance:stepInboxFight,change})
export {read as replayInboxAttempts}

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
