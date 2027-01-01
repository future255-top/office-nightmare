// B7.2d · full fight and versioned replays of the original three responses.
// The B5 entry and opening snapshot stay separate from the current hand.
import {isDeepStrictEqual as same} from 'node:util'
import {inbox} from './b4/inbox.mjs'
import {startInbox} from './b7-inbox-entry.mjs'
import {inboxActions} from './b7-inbox-actions.mjs'

const actions=inboxActions()
export const inboxIntent=actions.intent,stepInboxFight=actions.step
export const fightRules='B7.2d/inbox-fight/model/1'
// Keep the cycle API and its serialized version paired for older callers.
export const rules='B7.2c2/inbox-cycle/model/1'
const hexAurora='B7.2c1/inbox-cycle/model/1'
const original='B7.2b/inbox-cycle/model/1'
export function inboxBattle({deck,first}){
 return {...structuredClone(first),deck:structuredClone(deck),removed:null,previousDirect:0}
}

export function startInboxFight(entry){
 return inboxBattle(startInbox(entry))
}

export function stepInbox(state,move){
 if(state.outcome==='active'&&state.heroes.turn>inbox.cycle.length)
  throw Error('Úvodný cyklus sa už skončil')
 return stepInboxFight(state,move)
}

export function replayInbox(record){
 if(![fightRules,rules,hexAurora,original].includes(record?.rules)||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))
  throw Error('Neplatný záznam alebo verzia pravidiel')
 const initial=startInboxFight(record.entry),steps=[]
 const advance=record.rules===fightRules?stepInboxFight:stepInbox
 let state=initial
 for(const move of record.moves){
  try{
   if(record.rules===original&&/^(Hex|Aurora)-/.test(move?.[0]))
    throw Error('Karta mimo pravidiel B7.2b')
   if((record.rules===original||record.rules===hexAurora)&&/^(Volt|Nexus|Nox)-/.test(move?.[0]))
    throw Error('Karta mimo pravidiel '+record.rules.split('/')[0])
   const step=advance(state,move)
   steps.push(step)
   state=step.state
  }catch(cause){
   throw new Error('Inbox · ťah '+state.heroes.turn+' · akcia '+(steps.length+1),{cause})
  }
 }
 return {initial,steps,final:state}
}
