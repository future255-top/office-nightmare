// Expose the consequences of changing the lineup before confirmation.
// The caller never receives a draw order, a ticket or the mutable ledger.
import {byId,cards} from './b2-cards.mjs'
import {deckFor} from './b5/rewards.mjs'
const owner=new Map(cards.map(c=>[c.key,c.heroId]))

export function reviewFor({economy,rescued},stop){
 const winners=economy.wins.at(-1).participants
 return function review(team){
  const choices=stop.rewards(team)
  const {rows}=stop.preview(team,choices[0]??null)
  const deck=deckFor(economy,team)
  const members=rows.map(({id,hp,cap,give,receive})=>{
   const options=choices.filter(r=>owner.get(r.key)===id)
   const status=id===rescued?'rescued':!winners.includes(id)?'substitute':
    options.length?'eligible':'maxed'
   const equipped=deck.filter(c=>byId.get(c.id).heroId===id)
    .map(c=>({key:byId.get(c.id).key,tier:c.tier}))
   return {id,status,hp,cap,give,receive,equipped,options}
  })
  const reason=choices.length?null:members.some(m=>m.status==='maxed')?'fully-upgraded':'no-returning-winner'
  return {members,reason,required:choices.length>0}
 }
}
