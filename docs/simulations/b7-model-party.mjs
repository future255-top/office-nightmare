// Board conversion shared with the client. No dependency on retry storage.
import {byId} from './b2-cards.mjs'
import {begin} from './b3-abilities.mjs'

export function modelParty({board,battle:{team},deck:slots,max},ward=0){
 const deck=slots.map(card=>({...card,key:byId.get(card.id).key}))
 const active=new Map(deck.map(c=>[c.slot,c.key]))
 const stats=values=>Object.fromEntries(team.map((id,i)=>[id,values[i]]))
 const {life,boss,e,charge}=board
 const heroes=begin(team,{hp:stats(life),maxHp:stats(max),boss,maxBoss:boss,energy:e,charge,ward,
  hand:board.hand.map(k=>active.get(k)),pile:board.pile.map(k=>active.get(k))})
 return {deck,heroes}
}
