// Standalone first fight. The replay input contains decisions, never a deck,
// a prediction or a client save. Only the shuffle comes from the v21 arena.
import {makeArena} from './k14-arena.mjs'
import {FIRST_RESCUES} from './b1-routes.mjs'
import {cards} from './b2-cards.mjs'
import {cardRecord} from './b2-card-audit.mjs'
import {begin,resolveCard,ultimate,resolveBossTurn} from './b3-abilities.mjs'
import * as hydra from './b4/hydra.mjs'

export const rules='B7.1a/hydra/v21/1'
const party=['aegis','chronos','ember']
const arena=makeArena()
const starters=new Map(cards.filter(c=>party.includes(c.heroId)&&c.kind==='base')
 .map(c=>[c.key,cardRecord(c.id)]))
const handSize=5

// Draw only after the casualties are known. Used cards precede the rest of
// the old hand in the discard pile. A terminal response never draws again.
function deal(heroes,rng,pile,discard,active){
 const live=new Set(heroes.team.filter(h=>h.hp).map(h=>h.id))
 const keep=key=>live.has(starters.get(key).heroId)
 const deck={rng,hand:[],pile:pile.filter(keep),discard:discard.filter(keep)}
 if(active)arena.draw(deck,handSize)
 heroes.hand=deck.hand
 heroes.pile=deck.pile
 return {heroes,rng:deck.rng,discard:deck.discard,loan:0,perBlock:0}
}

export function startHydra(seed){
 if(!Number.isSafeInteger(seed)||seed<1||seed>0xffffffff)throw Error('Neplatné číslo rozdania')
 const {rng,discard}=arena.begin(0,seed)
 const boss=hydra.hydra.maxHp
 const heroes=begin(party,{boss,maxBoss:boss})
 const opening={turn:1,boss,before:boss,life:heroes.team.map(h=>h.hp),weak:false,ward:0}
 return {...deal(heroes,rng,[],discard,true),opening,outcome:'active'}
}

export function hydraIntent(state,model=hydra){
 if(state.outcome!=='active')return null
 return model.intent({...state.opening,boss:state.heroes.boss})
}

// Resolve primary effects from the original B2 cards. B3 pays the cost,
// handles the passive triggers and owns the charge, shields and fire queue.
function playCard(state,card,aim){
 const {heroes}=state
 const {key,effect,value,params}=card
 const hit=amount=>({type:'hit',amount})
 const shield=h=>({type:'shield',target:h.id,amount:value})
 const next={...state,discard:[...state.discard,key]}
 let parts=[]
 switch(effect){
  case 'attack':parts=[hit(value)];break
  case 'bash':{
   const owner=heroes.team.find(h=>h.id===card.heroId)
   parts=[hit(value+(owner.shield?params.shieldBonus:0))]
   break
  }
  case 'shield':parts=[shield(heroes.team[aim])];break
  case 'shieldAll':parts=heroes.team.filter(h=>h.hp).map(shield);break
  case 'weaken':next.opening={...state.opening,weak:true};break
  case 'burn':parts=Array.from({length:params.doses},()=>({type:'ignite',amount:value}));break
  case 'detonate':parts=[hit(value),{type:'burn',amount:heroes.fire.length}];break
  case 'counter':
   parts=[hit(value)]
   next.perBlock=params.perBlock
   break
  case 'loan':
   parts=[{type:'energy',amount:value}]
   next.loan=params.debt
   break
  default:throw Error('Chýba pravidlo karty '+key)
 }
 next.heroes=resolveCard(heroes,key,parts)
 return next
}

// One immutable decision. Keep the impact report apart from next-turn HP.
export function stepHydra(state,move,model=hydra){
 if(state.outcome!=='active')throw Error('Súboj sa už skončil')
 if(!Array.isArray(move)||move.length<1||move.length>2||typeof move[0]!=='string')
  throw Error('Neplatná akcia')
 const [key,aim=0]=move,card=starters.get(key)
 // v21's firstTwo policy supplies a slot even for untargeted cards.
 // Only a targeted effect reads it or requires a living recipient.
 if(!Number.isInteger(aim)||aim<0||aim>=party.length)
  throw Error('Neplatný cieľ')
 const {heroes,opening,perBlock,loan,rng,discard}=state
 if(key==='end'){
  const resolved=resolveBossTurn(heroes,model,opening,{perBlock},{energy:4-loan})
  const {result}=resolved
  const next=deal(resolved.heroes,rng,heroes.pile,discard.concat(heroes.hand),result.outcome==='active')
  return {state:{...next,opening:resolved.opening,outcome:result.outcome},result}
 }
 let next
 if(/^![012]$/.test(key)){
  next={...state,heroes:ultimate(heroes,party[Number(key[1])])}
 }else{
  if(!card)throw Error('Neznáma karta '+key)
  next=playCard(state,card,aim)
 }
 // A lethal card wins immediately, before any end-of-turn fire or attack.
 if(!next.heroes.boss){
  next.outcome='win'
  next.opening=null
 }
 return {state:next,result:null}
}

// A prefix is a valid replay. Continue it with stepHydra or replay the
// extended sequence from the same seed. No client or strategy is consulted.
export function replayHydra(record,model=hydra){
 if(record?.rules!==rules||!FIRST_RESCUES.includes(record.rescue)||!Array.isArray(record.moves)||
    Object.keys(record).some(k=>!['rules','rescue','seed','moves'].includes(k)))
  throw Error('Neplatný záznam alebo verzia pravidiel')
 const initial=startHydra(record.seed),steps=[]
 let state=initial
 for(const move of record.moves){
  try{
   const step=stepHydra(state,move,model)
   steps.push(step)
   state=step.state
  }catch(cause){
   throw new Error('Rozdanie '+record.seed+' · ťah '+state.heroes.turn+' · akcia '+(steps.length+1),{cause})
  }
 }
 return {initial,steps,final:state,rescue:record.rescue}
}
