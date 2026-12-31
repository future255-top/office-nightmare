// One action and the following response, or just the response. The visible
// hand size may change on DELETE. Never reveal which card would be removed.
import {stepQueryFight,queryIntent} from './b7-query.mjs'
import {projectTurn} from './b7-model-forecast.mjs'

function details(ready,after,r,first){
 const h=after.heroes
 return {
  actionLoss:first.result?0:ready.actionLoss.at(-1),
  healed:r?.healed??0,
  next:after.outcome==='active'?{
   energy:h.energy,loan:ready.loan,handSize:h.hand.length,deleted:after.removed!==null
  }:null
 }
}

export function forecastQuery(s,move){
 return projectTurn(s,move,stepQueryFight,queryIntent,details)
}
