// B7.3b · One log of decisions from the paid fourth encounter.
import {isDeepStrictEqual as same} from 'node:util'
import {dashboardActions} from './b7-dashboard-actions.mjs'
import {startDashboard} from './b7-dashboard-entry.mjs'
export {canAim} from './b7-model-cards.mjs'

const actions=dashboardActions()
export const dashboardIntent=actions.intent,stepDashboardCard=actions.card,
 stepDashboardCycle=actions.cycle,stepDashboardFight=actions.step

export const rules='B7.3b/dashboard-cards/model/1'
export const cycleRules='B7.3c/dashboard-cycle/model/1'
export const fightRules='B7.3d/dashboard-fight/model/1'
export function dashboardBattle({deck,first}){
 return {...structuredClone(first),deck:structuredClone(deck),previousDirect:0}
}

export function replayDashboard(record){
 if(![rules,cycleRules,fightRules].includes(record?.rules)||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))throw Error('Neplatný záznam Dashboardu')
 const advance=record.rules===fightRules?stepDashboardFight:
  record.rules===cycleRules?stepDashboardCycle:stepDashboardCard
 const initial=dashboardBattle(startDashboard(record.entry)),steps=[]
 let final=initial
 for(const move of record.moves){
  const step=advance(final,move)
  steps.push(step)
  final=step.state
 }
 return {initial,steps,final}
}
