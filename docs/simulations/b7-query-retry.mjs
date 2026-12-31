// Rebuild the paid entrance before revising a fourth reward. Only a
// team without an eligible card can explicitly submit a null decision.
import {isDeepStrictEqual as same} from 'node:util'
import {reviseAttempt} from './b5/retry.mjs'
import {modelAttempts,fields,required} from './b7-model-attempts.mjs'
import {rewardFor} from './b7-inbox-entry.mjs'
import {queryOpening,startQuery} from './b7-query-entry.mjs'
import {queryBattle,stepQueryFight} from './b7-query.mjs'

export const rules='B7.4e/query-attempts/model/1'
function options(state,ticket,team){
 return required(reviseAttempt(state,{type:'options',ticket,team})).result.options
}

function change(state,event,type){
 fields(event,'type','ticket','team','reward')
 if(event.type!=='revise')throw Error('Neplatná zmena po prehre')
 const {ticket,team,reward}=event
 const choices=options(state,ticket,team)
 const found=choices.find(({order})=>same(rewardFor(order),reward))
 if(!found&&(choices.length||reward!==null))throw Error('Neplatná štvrtá odmena')
 return required(reviseAttempt(state,{type,ticket,team,order:found?.order??null}))
}

const {replay,read,settle}=modelAttempts({rules,visitRules:rules,startEntry:startQuery,
 battle:queryBattle,openingFor:queryOpening,advance:stepQueryFight,change})
export {read as replayQueryAttempts,settle as settleQuery}

export function queryRewardsAfterLoss(record,ticket,team){
 return options(replay(record).state,ticket,team).map(({order})=>rewardFor(order))
}
export function previewQueryChange(record,event){
 return queryBattle(queryOpening(change(replay(record).state,event,'preview').result))
}
