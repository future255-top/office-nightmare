// Re-evaluate the ordinary reward against the paid stop on each revision.
// Only a trio with no eligible cards can explicitly choose null.
import {isDeepStrictEqual as same} from 'node:util'
import {reviseAttempt} from './b5/retry.mjs'
import {modelAttempts,fields,required} from './b7-model-attempts.mjs'
import {rewardFor} from './b7-inbox-entry.mjs'

function options(state,ticket,team){
 return required(reviseAttempt(state,{type:'options',ticket,team})).result.options
}

function change(state,event,type,error){
 fields(event,'type','ticket','team','reward')
 if(event.type!=='revise')throw Error('Neplatná zmena po prehre')
 const {ticket,team,reward}=event
 const choices=options(state,ticket,team)
 const found=choices.find(({order})=>same(rewardFor(order),reward))
 if(!found&&(choices.length||reward!==null))throw Error(error)
 return required(reviseAttempt(state,{type,ticket,team,order:found?.order??null}))
}

export function choiceAttempts({rules,startEntry,battle,openingFor,advance,error}){
 const revise=(state,event,type)=>change(state,event,type,error)
 const {replay,read,settle}=modelAttempts({rules,visitRules:rules,startEntry,battle,openingFor,advance,change:revise})
 function rewards(record,ticket,team){
  return options(replay(record).state,ticket,team).map(({order})=>rewardFor(order))
 }
 function preview(record,event){
  return battle(openingFor(revise(replay(record).state,event,'preview').result))
 }
 return {read,settle,rewards,preview}
}
