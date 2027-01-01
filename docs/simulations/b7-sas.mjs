import {isDeepStrictEqual as same} from 'node:util'
import {sasActions} from './b7-sas-actions.mjs'
import {startSas} from './b7-sas-entry.mjs'

export const rules='B7.5b/sas-cards/model/1'
export const cycleRules='B7.5c/sas-cycle/model/1'
export const fightRules='B7.5d/sas-fight/model/1'
export function sasBattle({first,deck}){
 return {...structuredClone(first),deck:structuredClone(deck),previousHero:null,previousDirect:0}
}
export const {intent:sasIntent,cost:sasCost,card:stepSasCard,cycle:stepSasCycle,step:stepSasFight,moves:sasMoves}=sasActions()

export function replaySas(record){
 if(![rules,cycleRules,fightRules].includes(record?.rules)||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))throw Error('Neplatný záznam SAS')
 const advance=record.rules===fightRules?stepSasFight:
  record.rules===cycleRules?stepSasCycle:stepSasCard
 const initial=sasBattle(startSas(record.entry)),steps=[]
 let final=initial
 for(const move of record.moves){
  const step=advance(final,move)
  steps.push(step)
  final=step.state
 }
 return {initial,steps,final}
}
