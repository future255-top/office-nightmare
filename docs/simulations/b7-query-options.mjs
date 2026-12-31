// Rebuild legal choices from the active hand. Never use a preview to
// authorize a move, and never identify the card temporarily held by DELETE.
import {cardCost,limits} from './b3-abilities.mjs'
import {forecastQuery} from './b7-query-forecast.mjs'
import {modelMoves as queryMoves} from './b7-model-moves.mjs'
export {movesFor} from './b7-model-moves.mjs'
export {queryMoves}

// One extra action versus ending now. If either continuation is terminal,
// the next deal cannot be compared. Positive damage means lower boss HP.
export function compareQuery(s){
 const baseline=forecastQuery(s)
 const choices=queryMoves(s).map(move=>{
  const forecast=forecastQuery(s,move)
  const cost=move[0][0]==='!'?limits.cost:cardCost(s.heroes,move[0])
  const hpDelta=forecast.team.map((t,i)=>t.hp-baseline.team[i].hp)
  const next=forecast.next&&baseline.next
  return {forecast,cost,hpDelta,bossDamageDelta:baseline.boss-forecast.boss,
   handDelta:next?forecast.next.handSize-baseline.next.handSize:null,
   energyDelta:next?forecast.next.energy-baseline.next.energy:null}
 })
 return {baseline,choices}
}
