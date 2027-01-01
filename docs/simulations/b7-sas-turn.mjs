import {comparisons,decisions} from './b7-model-turn.mjs'
import {sasMoves,sasCost,sasIntent,stepSasFight} from './b7-sas.mjs'
import {replaySasAttempts} from './b7-sas-retry.mjs'

export {sasMoves}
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
