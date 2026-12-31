import {canAim} from './b7-model-cards.mjs'
import {queryMoves} from './b7-query-options.mjs'
import {comparisons,decisions} from './b7-model-turn.mjs'
import {sasCost,sasIntent,stepSasFight} from './b7-sas.mjs'
import {replaySasAttempts} from './b7-sas-retry.mjs'

// B3 legal base actions first, then the real surcharge and live attack targets.
export function sasMoves(s){
 if(s.outcome!=='active')return []
 const {playerTargets}=sasIntent(s)
 return queryMoves(s).flatMap(move=>{
  const [key]=move
  if(sasCost(s,key)>s.heroes.energy)return []
  return canAim(s,key)?playerTargets.map(target=>[key,target]):[move]
 })
}
function details(ready,after,r,first){
 const o=after.opening
 return {hits:first.hits,minions:ready.opening?.minions.slice()??[0,0],
  warning:r?.warning??null,
  effects:o?{macro:o.macro,overflow:o.overflow,merged:o.merged,
   fatal:o.fatal,minions:o.minions.slice()}:null}
}
const {forecast,compare}=comparisons({advance:stepSasFight,intent:sasIntent,
 moves:sasMoves,cost:sasCost,details})
const {turn,confirm}=decisions(replaySasAttempts,compare)
export {forecast as forecastSas,compare as compareSas,turn as sasTurn,confirm as confirmSasMove}
