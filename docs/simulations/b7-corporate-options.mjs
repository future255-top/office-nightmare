import {cardCost,limits} from './b3-abilities.mjs'
import {corporateCovers,corporateIntent,stepCorporateFight} from './b7-corporate.mjs'
import {modelMoves} from './b7-model-moves.mjs'
import {comparisons} from './b7-model-turn.mjs'

const regular=comparisons({
 advance:stepCorporateFight,intent:corporateIntent,moves:modelMoves,
 cost:(s,key)=>key.startsWith('!')?limits.cost:cardCost(s.heroes,key),
 details:(ready,after,r)=>({
  scene:r?.scene??null,
  nextKpi:after.opening?.kpi??null,
  nextWard:after.heroes.ward
 })
})

// Do not resolve a pending door using the preview default. Compare
// explicit covers first, or play another legal card before committing.
export function forecastCorporate(s,move){
 if(corporateIntent(s)?.pending&&move?.[0]!=='cover')throw Error('Najprv vyber obranu dverí')
 return regular.forecast(s,move)
}
export function compareCorporate(s){
 const covers=corporateCovers(s)
 if(covers.length)return {baseline:null,choices:[],actions:modelMoves(s),
  covers:covers.map(m=>forecastCorporate(s,m))}
 if(s.outcome!=='active')return {baseline:null,choices:[],actions:[],covers:[]}
 return {...regular.compare(s),actions:modelMoves(s),covers:[]}
}
