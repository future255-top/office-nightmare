// B7.2d · full fight and versioned replays of the original three responses.
// The B5 entry and opening snapshot stay separate from the current hand.
import {isDeepStrictEqual as same} from 'node:util'
import {byId} from './b2-cards.mjs'
import {castModelCard} from './b7-model-cards.mjs'
import {resolveBossTurn,ultimate} from './b3-abilities.mjs'
import * as model from './b4/inbox.mjs'
import {startInbox} from './b7-inbox-entry.mjs'
import {deal} from './b7-trio.mjs'

export const fightRules='B7.2d/inbox-fight/model/1'
// Keep the cycle API and its serialized version paired for older callers.
export const rules='B7.2c2/inbox-cycle/model/1'
const hexAurora='B7.2c1/inbox-cycle/model/1'
const original='B7.2b/inbox-cycle/model/1'
const {inbox}=model
const effects=s=>({discard:s.removed??[],redirect:s.redirect??null,
 weakPower:s.weakPower??3,perBlock:s.perBlock,guard:s.guard})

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

export function stepInbox(state,move){
 if(state.outcome==='active'&&state.heroes.turn>inbox.cycle.length)
  throw Error('Úvodný cyklus sa už skončil')
 return stepInboxFight(state,move)
}

// Keep the actual next deal. B4 rotates its intent from the absolute turn
// and the previous flood's spam count, including across a phase change.
export function stepInboxFight(state,move){
 if(state.outcome!=='active')throw Error('Súboj sa už skončil')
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
 }else next=castModelCard(s,move,model,effects,inboxIntent)
 if(!next.heroes.boss){
  next.opening=null
  next.outcome='win'
 }
 return {state:next,result:null}
}

export function replayInbox(record){
 if(![fightRules,rules,hexAurora,original].includes(record?.rules)||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))
  throw Error('Neplatný záznam alebo verzia pravidiel')
 const initial=startInboxFight(record.entry),steps=[]
 const advance=record.rules===fightRules?stepInboxFight:stepInbox
 let state=initial
 for(const move of record.moves){
  try{
   if(record.rules===original&&/^(Hex|Aurora)-/.test(move?.[0]))
    throw Error('Karta mimo pravidiel B7.2b')
   if((record.rules===original||record.rules===hexAurora)&&/^(Volt|Nexus|Nox)-/.test(move?.[0]))
    throw Error('Karta mimo pravidiel '+record.rules.split('/')[0])
   const step=advance(state,move)
   steps.push(step)
   state=step.state
  }catch(cause){
   throw new Error('Inbox · ťah '+state.heroes.turn+' · akcia '+(steps.length+1),{cause})
  }
 }
 return {initial,steps,final:state}
}
