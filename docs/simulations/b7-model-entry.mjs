// Shared by Inbox and Dashboard. B5 keeps the original campaign seed.
// Draw physical positions first. Only the paid deck identifies the spell.
import {byId,cardsForHero} from './b2-cards.mjs'
import {begin} from './b3-abilities.mjs'
import {beginAttempt} from './b5/retry.mjs'
import {makeArena} from './k14-arena.mjs'
import {keeperSeed} from './k16-match.mjs'

const arena=makeArena()
export function dealModel(economy,boss,maxHp,handSize=5){
 if(!Number.isInteger(boss)||boss<3||boss>10||economy.entry?.boss!==boss-1)throw Error('Neplatné poradie boja')
 const {campaignNo,entry:{team},health,wins}=economy
 const seed=wins.at(-1).seed
 let dealSeed=seed
 for(let i=1;i<boss;i++)dealSeed=keeperSeed(dealSeed)
 const {rng}=arena.begin(boss-1,dealSeed)
 const discard=team.flatMap(id=>cardsForHero(id).filter(c=>c.kind==='base').map(c=>c.key))
 const board={b:boss-1,turn:1,boss:maxHp,life:team.map(id=>health[id].hp),e:4,charge:0,
  hand:[],pile:[],discard,rng}
 arena.draw(board,handSize)
 const attempt=beginAttempt(economy,{campaignNo,boss,seed,team},board)
 if(!attempt.result)throw Error('B5 · '+attempt.reason)
 return attempt
}

export function modelParty({board,battle:{team},deck:slots,max},ward=0){
 const deck=slots.map(card=>({...card,key:byId.get(card.id).key}))
 const active=new Map(deck.map(c=>[c.slot,c.key]))
 const stats=values=>Object.fromEntries(team.map((id,i)=>[id,values[i]]))
 const {life,boss,e,charge}=board
 const heroes=begin(team,{hp:stats(life),maxHp:stats(max),boss,maxBoss:boss,energy:e,charge,ward,
  hand:board.hand.map(k=>active.get(k)),pile:board.pile.map(k=>active.get(k))})
 return {deck,heroes}
}
