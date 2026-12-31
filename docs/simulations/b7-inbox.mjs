// B7.2d · full fight and versioned replays of the original three responses.
// The B5 entry and opening snapshot stay separate from the current hand.
import {isDeepStrictEqual as same} from 'node:util'
import {byId} from './b2-cards.mjs'
import {cardRecord} from './b2-card-audit.mjs'
import {resolveBossTurn,resolveCard,ultimate} from './b3-abilities.mjs'
import * as model from './b4/inbox.mjs'
import {startInbox} from './b7-inbox-entry.mjs'
import {deal,playTrioCard} from './b7-trio.mjs'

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

// B2 supplies card values. B3 owns payment, passive triggers and the
// last attack used by Hex. Echo sees only the immediately preceding card.
function playReserve(s,card,index){
 let h=s.heroes,parts
 const {key,value,params}=card
 const ally=h.team[index]
 if(card.target==='ally'&&!ally.hp)throw Error('Neplatný cieľ')
 if(key==='Oracle-0'){
  if(index<0||index>=Math.min(value,h.pile.length))throw Error('Neplatný výber karty pre Veštbu')
  const pile=h.pile.slice()
  pile.unshift(...pile.splice(index,1))
  h={...h,pile}
  parts=[{type:'draw',amount:1}]
 }else if(key==='Oracle-1'){
  parts=[{type:'hit',amount:value+(h.round.triggered.includes('oracle')?3:0)}]
 }else if(key==='Oracle-2'){
  parts=h.team.filter(t=>t.hp).map(t=>({type:'shield',target:t.id,amount:value}))
  parts.push({type:'draw',amount:1})
 }else if(key==='Hex-0'){
  parts=[{type:'hit',amount:value},{type:'curse',amount:params.turns}]
 }else if(key==='Hex-2'){
  parts=[{type:'hit',amount:value,pierce:h.turn<=h.curseUntil}]
 }else if(key==='Aurora-0'){
  parts=[{type:ally.hp===ally.max?'shield':'heal',target:ally.id,amount:value}]
 }else if(key==='Aurora-1'){
  const first=Object.keys(h.round.played).length===0
  parts=[{type:'hit',amount:value+(first?params.firstBonus:0)}]
 }else if(key==='Aurora-2'){
  parts=h.team.filter(t=>t.hp).flatMap(t=>[
   {type:'shield',target:t.id,amount:value},{type:'heal',target:t.id,amount:params.heal}
  ])
 }else if(key==='Volt-0'){
  parts=[{type:'hit',amount:value}]
 }else if(key==='Volt-1'){
  // A single payment and passive check for the entire chain.
  parts=Array.from({length:params.hits},()=>({type:'hit',amount:value}))
 }else if(key==='Volt-2'){
  parts=[{type:'shield',target:ally.id,amount:value}]
  // Track this recipient until the real strike, including any redirection.
  s={...s,guard:{slot:index,damage:params.counter}}
 }else if(key==='Nexus-0'){
  const patient=h.team.filter(t=>t.hp).reduce((a,b)=>a.max-a.hp>=b.max-b.hp?a:b)
  parts=[{type:'shield',target:ally.id,amount:value},
   {type:'heal',target:patient.id,amount:params.heal}]
 }else if(key==='Nexus-1'){
  const full=h.team.every(t=>t.hp===t.max)
  parts=h.team.filter(t=>t.hp).map(t=>({
   type:'shield',target:t.id,amount:value+(full?params.fullBonus:0)
  }))
 }else if(key==='Nexus-2'){
  const allies=h.team.filter(t=>t.hp&&t.id!==card.heroId&&t.shield)
  parts=[{type:'hit',amount:value+params.perAlly*allies.length}]
 }else if(key==='Nox-0'){
  parts=[{type:'hit',amount:value,pierce:true}]
 }else if(key==='Nox-1'){
  // The first hit can remove the ward before B3 checks the second.
  parts=[{type:'hit',amount:value},{type:'hit',amount:value,pierce:true}]
 }else if(key==='Nox-2'){
  const {target}=inboxIntent(s)
  const single=target.length===1&&target[0]===index
  parts=[{type:'shield',target:ally.id,amount:value+(single?params.singleBonus:0)}]
 }else throw Error('Chýba pravidlo rezervnej karty '+key)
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
 if(card.effect!=='weaken'&&!['aegis','chronos','ember','elixir'].includes(card.heroId))
  return playReserve(s,card,aim)
 const next=playTrioCard(s,card,aim,actor,model,effects(s))
 // One pending weakening in B4. A weaker second cast cannot undo the first.
 if(card.effect==='weaken')next.weakPower=Math.max(s.weakPower??0,card.value)
 return next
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
 }else next=cast(s,move)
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
