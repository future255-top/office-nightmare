import {byId} from './b2-cards.mjs'
import {deal} from './b7-trio.mjs'
import {ultimate,resolveBossTurn} from './b3-abilities.mjs'
import * as original from './b4/query.mjs'
import {castModelCard} from './b7-model-cards.mjs'

const effects=s=>({redirect:s.redirect??null,weakPower:s.weakPower??3,
 perBlock:s.perBlock,guard:s.guard,actionLoss:s.actionLoss})
const current=(opening,h)=>({...opening,boss:h.boss,e:h.energy,ward:h.ward,
 life:h.team.map(t=>t.hp),sh:h.team.map(t=>t.shield)})

// Shared actions for archived B7 records and the campaign's difficulty contracts.
export function queryActions(profile=()=>original){
 function queryIntent(s){
  return s.outcome==='active'?profile(s).intent(current(s.opening,s.heroes),effects(s)):null
 }

 // ROLLBACK counts adjacent decisions, including zeroes. A chain, detonation
 // or triggered hit is part of the one action paid for, never a new action.
 function stepQueryCard(s,move){
  if(s.outcome!=='active')throw Error('Súboj sa už skončil')
  if(!Array.isArray(move)||typeof move[0]!=='string')throw Error('Neplatná akcia')
  const [key]=move
  let next
  if(/^![012]$/.test(key)&&move.length===1){
   const actor=s.heroes.team[Number(key[1])]
   next={...s,heroes:ultimate(s.heroes,actor.id),previousHero:null,previousDirect:0}
  }else{
   next=castModelCard(s,move,profile(s),effects,queryIntent)
   next.previousHero=byId.get(s.deck.find(c=>c.key===key).id).heroId
  }
  next.actionLoss=s.actionLoss.concat(s.heroes.boss-next.heroes.boss)
  if(next.heroes.boss)next.opening=current(next.opening,next.heroes)
  else{
   next.opening=null
   next.outcome='win'
  }
  return {state:next,result:null}
 }

 // DELETE sets aside the final card of the new physical hand. No other
 // draw can see it before cleanup. Restore it after the unused hand.
 function respond(s){
  const model=profile(s)
  const {heroes,opening,result}=resolveBossTurn(s.heroes,model,s.opening,effects(s),
   {energy:4-s.loan,regen:s.regen})
  const discard=s.discard.concat(s.heroes.hand,s.removed===null?[]:[s.removed])
  const next=deal(heroes,s.rng,s.heroes.pile,discard,!!opening)
  let removed=null
  if(opening){
   const projected=model.opening(opening,heroes.hand)
   heroes.hand=projected.kept
   removed=projected.removed
  }
  return {state:{...next,opening,deck:s.deck,outcome:result.outcome,removed,
   actionLoss:[],previousHero:null,previousDirect:0},result}
 }

 function stepQueryCycle(s,move){
  if(s.outcome!=='active')throw Error('Súboj sa už skončil')
  if(s.heroes.turn>original.query.cycle.length)throw Error('Úvodný cyklus sa už skončil')
  return stepQueryFight(s,move)
 }

 function stepQueryFight(s,move){
  if(s.outcome!=='active')throw Error('Súboj sa už skončil')
  if(Array.isArray(move)&&move.length===1&&move[0]==='end')return respond(s)
  return stepQueryCard(s,move)
 }
 return {intent:queryIntent,card:stepQueryCard,cycle:stepQueryCycle,step:stepQueryFight}
}
