import {byId} from './b2-cards.mjs'
import {corporate,start,intent} from './b4/corporate.mjs'
import {prepareCorporate} from './b7-corporate-entry.mjs'

// A lineup comparison is deliberately separate from starting an attempt.
// Use the actual B5 preview and B4 announcement without dealing the hand.
export function finalKitchen(hallucination){
 const stop=prepareCorporate(hallucination)
 function compare(team){
  return stop.choices(team).map(choice=>{
   const {rows}=stop.preview(team,choice)
   const life=rows.map(t=>t.hp)
   const attack=intent(start(life))
   const target=attack.target[0]
   const card=choice.kind==='II'?byId.get(choice.cardId):null
   return {
    choice,upgrade:card?{owner:card.heroId,key:card.key,tier:'II'}:null,
    members:rows.map(({id,before,hp,cap})=>({id,hp,cap,restored:hp-before})),
    opening:{name:attack.name,force:attack.force,target,hero:rows[target].id},
    boss:corporate.maxHp
   }
  })
 }
 return {teams:stop.teams,compare}
}
