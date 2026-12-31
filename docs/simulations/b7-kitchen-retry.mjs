// The kitchen kind stays locked after defeat. B5 derives eligible teams
// and upgrades from the original paid stop, even after several revisions.
import {reviseAttempt} from './b5/retry.mjs'
import {modelAttempts,fields,required} from './b7-model-attempts.mjs'
function change(state,event,type){
 fields(event,'type','ticket','team','choice')
 if(event.type!=='revise')throw Error('Neplatná zmena v kuchynke')
 const {ticket,team,choice:kitchen}=event
 return required(reviseAttempt(state,{type,ticket,team,kitchen}))
}

export function kitchenAttempts({rules,startEntry,battle,openingFor,advance}){
 const {replay,read,settle}=modelAttempts({rules,visitRules:rules,startEntry,battle,openingFor,advance,change})
 function choices(record,ticket,team){
  const {state}=replay(record)
  return required(reviseAttempt(state,{type:'options',ticket,team})).result.options
 }
 function preview(record,decision){
  const {state}=replay(record)
  return battle(openingFor(change(state,decision,'preview').result))
 }
 return {read,settle,choices,preview}
}
