// Real decisions for the turn 13 fork, shared between B7 campaign tests.
import {keeperLog} from './b7-inbox-entry-check.mjs'
import {rules as entryRules} from './b7-inbox-entry.mjs'
import {rules,replayInboxAttempts} from './b7-inbox-retry.mjs'

// All three outcomes are reachable from the same start of turn 13.
export const toFinalTurn=[
 ['r'],['v',0],['h'],['w'],['p'],['end'],
 ['discard',['a']],['g'],['p'],['end'],
 ['discard',['a']],['w'],['h'],['r'],['v',1],['end'],
 ['g'],['a'],['end'],
 ['discard',['h']],['r'],['g'],['v',0],['w'],['end'],
 ['discard',['w']],['u'],['d'],['end'],
 ['a'],['v',1],['h'],['end'],
 ['discard',['u']],['w'],['g'],['p'],['end'],
 ['discard',['v']],['r'],['g'],['h'],['a'],['end'],
 ['u'],['p'],['end'],
 ['discard',['h','v']],['g'],['w'],['d'],['end'],
 ['discard',['w']],['h'],['v',2],['p'],['end']
]

export function inboxLog(rescue='Elixir',version=rules){
 const entry={rules:entryRules,keeper:keeperLog(47,rescue,0,'+g'),
  team:['aegis','chronos','ember'],reward:{kind:'II',key:'a'}}
 return {rules:version,entry,events:[]}
}

export function send(log,type,fields={}){
 const {ticket}=replayInboxAttempts(log)
 return {...log,events:[...log.events,{type,ticket,...fields}]}
}

export function winInbox(log=inboxLog()){
 return send(log,'play',{from:0,moves:[...toFinalTurn,['d'],['end']]})
}
