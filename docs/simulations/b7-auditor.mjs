import {isDeepStrictEqual as same} from 'node:util'
import * as model from './b4/auditor.mjs'
import {auditorActions} from './b7-auditor-actions.mjs'
import {startAuditor} from './b7-auditor-entry.mjs'

export const rules='B7.7b/auditor-cards/model/1'
export const cycleRules='B7.7c/auditor-cycle/model/1'
export const fightRules='B7.7d/auditor-fight/model/1'
export const {intent:auditorIntent,card:stepAuditorCard,step:stepAuditorFight}=auditorActions()
export function auditorBattle({first,deck}){
 return {...structuredClone(first),deck:structuredClone(deck),actions:[],previousHero:null,previousDirect:0}
}
export function stepAuditorCycle(s,move){
 if(s.heroes.turn>model.auditor.cycle.length)throw Error('Úvodný cyklus sa už skončil')
 return stepAuditorFight(s,move)
}

export function replayAuditor(record){
 if(![rules,cycleRules,fightRules].includes(record?.rules)||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))throw Error('Neplatný záznam auditu')
 const apply=record.rules===fightRules?stepAuditorFight:record.rules===cycleRules?stepAuditorCycle:stepAuditorCard
 const initial=auditorBattle(startAuditor(record.entry)),steps=[]
 let final=initial
 for(const move of record.moves){
  const step=apply(final,move)
  steps.push(step)
  final=step.state
 }
 return {initial,steps,final}
}
