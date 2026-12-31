// Rebuild legal choices from the active hand. Never use a preview to
// authorize a move, and never identify the card temporarily held by DELETE.
import {cards} from './b2-cards.mjs'
import {cardRecord} from './b2-card-audit.mjs'
import {cardCost,canUseUltimate,limits} from './b3-abilities.mjs'
import {forecastQuery} from './b7-query-forecast.mjs'

const byKey=new Map(cards.map(c=>[c.key,c]))
export function movesFor(s,key){
 const h=s.heroes
 if(s.outcome!=='active'||!h.hand.includes(key)||cardCost(h,key)>h.energy)return []
 const card=byKey.get(key)
 if(card.effect==='redraw')return h.hand.filter(k=>k!==key).map(k=>[key,k])
 if(key==='Hex-3'&&h.turn>h.curseUntil)return []
 if(card.effect==='scry'){
  const n=cardRecord(card.id,s.deck.find(c=>c.key===key).tier).value
  return h.pile.slice(0,n).map((_,i)=>[key,i])
 }
 if(card.target==='ally')return h.team.flatMap((t,i)=>t.hp?[[key,i]]:[])
 return [[key]]
}

export function queryMoves(s){
 if(s.outcome!=='active')return []
 const h=s.heroes
 const ultimates=h.team.flatMap(({id},i)=>canUseUltimate(h,id)?[['!'+i]]:[])
 return h.hand.flatMap(key=>movesFor(s,key)).concat(ultimates)
}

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
