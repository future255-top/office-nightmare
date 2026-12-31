// B7.2b · versioned decisions, through the third response only.
// The B5 entry and opening snapshot stay separate from the current hand.
import {isDeepStrictEqual as same} from 'node:util'
import {byId} from './b2-cards.mjs'
import {cardRecord} from './b2-card-audit.mjs'
import {resolveBossTurn,resolveCard,ultimate} from './b3-abilities.mjs'
import * as model from './b4/inbox.mjs'
import {startInbox} from './b7-inbox-entry.mjs'
import {deal,playTrioCard} from './b7-trio.mjs'

export const rules='B7.2b/inbox-cycle/model/1'
const {inbox}=model
const effects=s=>({discard:s.removed??[],redirect:s.redirect??null,
 weakPower:s.weakPower??3,perBlock:s.perBlock})

export function inboxBattle({deck,first}){
 return {...structuredClone(first),deck:structuredClone(deck),removed:null,previousDirect:0}
}

export function startInboxFight(entry){
 return inboxBattle(startInbox(entry))
}

// before, openingLife and openingHand are fixed. A paid card may still
// weaken the incoming attack or change its recipient by redirection.
export function inboxIntent(s){
 if(s.outcome!=='active')return null
 const {heroes:h}=s
 return model.intent({...s.opening,boss:h.boss,e:h.energy,life:h.team.map(t=>t.hp)},effects(s))
}

function choose(s,ids){
 if(s.removed!==null||!Array.isArray(ids))throw Error('Neplatné alebo oneskorené odhodenie')
 const {hand}=model.intent(s.opening,{discard:ids})
 const round={...s.heroes.round,handLimit:hand.cardLimit}
 return {...s,heroes:{...s.heroes,hand:hand.kept,round},removed:hand.discarded,
  discard:s.discard.concat(hand.discarded)}
}

function end(s){
 const {heroes,opening,result}=resolveBossTurn(s.heroes,model,s.opening,effects(s),
  {energy:4-s.loan,regen:s.regen})
 const next=deal(heroes,s.rng,s.heroes.pile,s.discard.concat(s.heroes.hand),!!opening,inbox.openingLimit)
 if(opening){
  const owners=new Map(s.deck.map(c=>[c.key,byId.get(c.id).heroId]))
  opening.openingHand=heroes.hand.map(id=>({id,owner:heroes.team.findIndex(h=>h.id===owners.get(id))}))
  heroes.round.handLimit=inbox.handLimit-opening.spam
 }
 return {state:{...next,opening,deck:s.deck,outcome:result.outcome,removed:null,previousDirect:0},result}
}

// Oracle looks at only the top cards of the current draw pile. Leave
// unpicked cards in their original order. B3 pays and applies the draw.
function playOracle(s,card,index){
 let h=s.heroes,parts
 const {key,value}=card
 if(card.effect==='scry'){
  if(index<0||index>=Math.min(value,h.pile.length))throw Error('Neplatný výber karty pre Veštbu')
  const pile=h.pile.slice()
  pile.unshift(...pile.splice(index,1))
  h={...h,pile}
  parts=[{type:'draw',amount:1}]
 }else if(card.effect==='attack'){
  parts=[{type:'hit',amount:value+(h.round.triggered.includes('oracle')?3:0)}]
 }else if(card.effect==='shieldAll'){
  parts=h.team.filter(t=>t.hp).map(t=>({type:'shield',target:t.id,amount:value}))
  parts.push({type:'draw',amount:1})
 }else throw Error('Neznáma karta Oracle')
 return {...s,discard:s.discard.concat(key),heroes:resolveCard(h,key,parts),
  previousDirect:parts[0].type==='hit'?parts[0].amount:0}
}

function cast(s,move){
 const [key,aim]=move
 const slot=s.deck.find(c=>c.key===key)
 if(!slot||!s.heroes.hand.includes(key))throw Error('Karta nie je v ruke')
 const card=cardRecord(slot.id,slot.tier)
 const actor=s.heroes.team.findIndex(t=>t.id===card.heroId)
 const targeted=card.target==='ally'||card.effect==='scry'
 if(move.length!==(targeted?2:1)||targeted&&(!Number.isInteger(aim)||aim<0||aim>2))
  throw Error('Neplatný cieľ alebo výber')
 if(card.heroId==='oracle')return playOracle(s,card,aim)
 if(!['aegis','chronos','ember','elixir'].includes(card.heroId))
  throw Error('Chýba pravidlo rezervnej karty '+key)
 const next=playTrioCard(s,card,aim,actor,model,effects(s))
 if(card.effect==='weaken')next.weakPower=card.value
 return next
}

export function stepInbox(state,move){
 if(state.outcome!=='active')throw Error('Súboj sa už skončil')
 if(state.heroes.turn>inbox.cycle.length)throw Error('Úvodný cyklus sa už skončil')
 if(!Array.isArray(move)||typeof move[0]!=='string')throw Error('Neplatná akcia')
 const [key]=move
 if(key==='discard'&&move.length===2)return {state:choose(state,move[1]),result:null}
 if(key==='end'&&move.length===1)return end(state)
 // Playing first implicitly keeps the entire hand and closes the choice.
 const s=state.removed===null?{...state,removed:[]}:state
 let next
 if(/^![012]$/.test(key)&&move.length===1){
  const actor=s.heroes.team[Number(key[1])]
  next={...s,heroes:ultimate(s.heroes,actor.id),previousDirect:0}
 }else next=cast(s,move)
 if(!next.heroes.boss){
  next.opening=null
  next.outcome='win'
 }
 return {state:next,result:null}
}

export function replayInbox(record){
 if(record?.rules!==rules||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))
  throw Error('Neplatný záznam alebo verzia pravidiel')
 const initial=startInboxFight(record.entry),steps=[]
 let state=initial
 for(const move of record.moves){
  try{
   const step=stepInbox(state,move)
   steps.push(step)
   state=step.state
  }catch(cause){
   throw new Error('Inbox · ťah '+state.heroes.turn+' · akcia '+(steps.length+1),{cause})
  }
 }
 return {initial,steps,final:state}
}
