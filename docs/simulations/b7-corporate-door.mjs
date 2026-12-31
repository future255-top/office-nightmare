import {corporateCovers,stepCorporateFight as step} from './b7-corporate.mjs'
import {modelMoves} from './b7-model-moves.mjs'

// A choice of guard can change a conditional shield. Resolve both orders
// through the same transitions as a confirmed turn. Never pick a default.
function result(ready,moves){
 const {state:after,result:r}=ready.outcome==='active'?step(ready,['end']):{state:ready}
 const strike=r?.strike,team=ready.heroes.team
 return {
  moves:moves.map(m=>[...m]),energy:ready.heroes.energy,choice:ready.cover??null,
  target:strike?.target.map(i=>team[i].id)??[],force:strike?.force??null,
  shield:team.map(h=>h.shield),blocked:r?.blocked??[0,0,0],loss:r?.loss??[0,0,0],
  hp:after.heroes.team.map(h=>h.hp),fallen:team.filter((h,i)=>h.hp&&!after.heroes.team[i].hp).map(h=>h.id),
  boss:after.heroes.boss,outcome:after.outcome,tick:r?.tick??0,reflected:r?.reflected??0
 }
}

export function doorPlans(s){
 const covers=corporateCovers(s)
 if(!covers.length)return null
 const guarded=covers.map(move=>step(s,move).state)
 const immediate=guarded.map((q,i)=>result(q,[covers[i]]))
 const actions=modelMoves(s).map(move=>{
  const played=step(s,move).state
  // A lethal hit or pending lethal burn removes the need for a guard.
  // Choosing one before the card is still a valid, separate decision.
  const remaining=corporateCovers(played)
  const before=remaining.length?remaining.map(c=>result(step(played,c).state,[move,c])):[result(played,[move])]
  const after=guarded.map((q,i)=>result(step(q,move).state,[covers[i],move]))
  return {move:[...move],before,after}
 })
 return {immediate,actions}
}
