import {cardCost,limits} from './b3-abilities.mjs'
import {auditorIntent,stepAuditorFight} from './b7-auditor.mjs'
import {modelMoves} from './b7-model-moves.mjs'
import {comparisons} from './b7-model-turn.mjs'

const {forecast,compare}=comparisons({
 advance:stepAuditorFight,intent:auditorIntent,moves:modelMoves,
 cost:(s,key)=>key.startsWith('!')?limits.cost:cardCost(s.heroes,key),
 details:(ready,after,r)=>({
  stripped:r?.stripped.slice()??[0,0,0],
  nextFindings:after.opening?.findings??null,
  nextRecent:after.opening?.recent.slice()??null
 })
})
export {forecast as forecastAuditor,compare as compareAuditor}
