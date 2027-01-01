// Playable cards and ultimates before applying a boss-specific restriction.
// Rebuild after every change of hand, energy, curse or living roster.
import {cards} from './b2-cards.mjs'
import {cardRecord} from './b2-card-audit.mjs'
import {cardCost,canUseUltimate} from './b3-abilities.mjs'

const byKey=new Map(cards.map(c=>[c.key,c]))
export function movesFor(s,key){
 const h=s.heroes
 if(s.outcome!=='active'||!h.hand.includes(key)||cardCost(h,key)>h.energy)return []
 const card=byKey.get(key)
 if(card.effect==='redraw')return h.hand.filter(k=>k!==key).map(k=>[key,k])
 if(key==='Hex-3'&&h.turn>h.curseUntil)return []
 if(card.effect==='scry'){
  const n=s.deck.find(c=>c.key===key).branch==='A'?5:cardRecord(card.id,s.deck.find(c=>c.key===key).tier).value
  return h.pile.slice(0,n).map((_,i)=>[key,i])
 }
 if(card.target==='ally')return h.team.flatMap((t,i)=>t.hp?[[key,i]]:[])
 return [[key]]
}

export function modelMoves(s){
 if(s.outcome!=='active')return []
 const h=s.heroes
 const ultimates=h.team.flatMap(({id},i)=>canUseUltimate(h,id)?[['!'+i]]:[])
 return h.hand.flatMap(key=>movesFor(s,key)).concat(ultimates)
}
