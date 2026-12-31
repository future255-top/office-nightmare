// The kitchen kind stays locked after defeat. B5 derives eligible teams
// and upgrades from the original paid stop, even after several revisions.
import {reviseAttempt} from './b5/retry.mjs'
import {modelAttempts,fields,required} from './b7-model-attempts.mjs'
import {dashboardOpening,startDashboard} from './b7-dashboard-entry.mjs'
import {dashboardBattle,stepDashboardFight} from './b7-dashboard.mjs'

export const rules='B7.3e/dashboard-attempts/model/1'

function change(state,event,type){
 fields(event,'type','ticket','team','choice')
 if(event.type!=='revise')throw Error('Neplatná zmena v kuchynke')
 const {ticket,team,choice:kitchen}=event
 return required(reviseAttempt(state,{type,ticket,team,kitchen}))
}

const {replay,read,settle}=modelAttempts({rules,visitRules:rules,startEntry:startDashboard,
 battle:dashboardBattle,openingFor:dashboardOpening,advance:stepDashboardFight,change})
export {read as replayDashboardAttempts,settle as settleDashboard}

export function dashboardChoicesAfterLoss(record,ticket,team){
 const {state}=replay(record)
 return required(reviseAttempt(state,{type:'options',ticket,team})).result.options
}

export function previewDashboardChange(record,decision){
 const {state}=replay(record)
 return dashboardBattle(dashboardOpening(change(state,decision,'preview').result))
}
