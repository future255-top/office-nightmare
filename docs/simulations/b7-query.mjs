import {isDeepStrictEqual as same} from 'node:util'
import {startQuery} from './b7-query-entry.mjs'
import {queryActions} from './b7-query-actions.mjs'

export const rules='B7.4b/query-cards/model/1'
export const cycleRules='B7.4c/query-cycle/model/1'
export const fightRules='B7.4d/query-fight/model/1'
export function queryBattle({first,deck}){
 return {...structuredClone(first),deck:structuredClone(deck),previousHero:null,previousDirect:0}
}
export const {intent:queryIntent,card:stepQueryCard,cycle:stepQueryCycle,step:stepQueryFight}=queryActions()

export function replayQuery(record){
 if(![rules,cycleRules,fightRules].includes(record?.rules)||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))throw Error('Neplatný záznam Query')
 const advance=record.rules===fightRules?stepQueryFight:
  record.rules===cycleRules?stepQueryCycle:stepQueryCard
 const initial=queryBattle(startQuery(record.entry)),steps=[]
 let final=initial
 for(const move of record.moves){
  const step=advance(final,move)
  steps.push(step)
  final=step.state
 }
 return {initial,steps,final}
}
