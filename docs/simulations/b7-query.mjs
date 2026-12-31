import {isDeepStrictEqual as same} from 'node:util'
import {byId} from './b2-cards.mjs'
import {ultimate} from './b3-abilities.mjs'
import * as model from './b4/query.mjs'
import {castModelCard} from './b7-model-cards.mjs'
import {startQuery} from './b7-query-entry.mjs'

export const rules='B7.4b/query-cards/model/1'
const effects=s=>({redirect:s.redirect??null,weakPower:s.weakPower??3,
 perBlock:s.perBlock,guard:s.guard,actionLoss:s.actionLoss})
const current=(opening,h)=>({...opening,boss:h.boss,e:h.energy,ward:h.ward,
 life:h.team.map(t=>t.hp),sh:h.team.map(t=>t.shield)})

export function queryBattle({first,deck}){
 return {...structuredClone(first),deck:structuredClone(deck),previousHero:null,previousDirect:0}
}
export function queryIntent(s){
 return s.outcome==='active'?model.intent(current(s.opening,s.heroes),effects(s)):null
}

// ROLLBACK counts adjacent decisions, including zeroes. A chain, detonation
// or triggered hit is part of the one action paid for, never a new action.
export function stepQueryCard(s,move){
 if(s.outcome!=='active')throw Error('Súboj sa už skončil')
 if(!Array.isArray(move)||typeof move[0]!=='string')throw Error('Neplatná akcia')
 const [key]=move
 let next
 if(/^![012]$/.test(key)&&move.length===1){
  const actor=s.heroes.team[Number(key[1])]
  next={...s,heroes:ultimate(s.heroes,actor.id),previousHero:null,previousDirect:0}
 }else{
  next=castModelCard(s,move,model,effects,queryIntent)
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

export function replayQuery(record){
 if(record?.rules!==rules||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))throw Error('Neplatný záznam Query')
 const initial=queryBattle(startQuery(record.entry)),steps=[]
 let final=initial
 for(const move of record.moves){
  const step=stepQueryCard(final,move)
  steps.push(step)
  final=step.state
 }
 return {initial,steps,final}
}
