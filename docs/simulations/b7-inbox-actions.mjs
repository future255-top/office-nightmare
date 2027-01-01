import {byId} from './b2-cards.mjs'
import {castModelCard} from './b7-model-cards.mjs'
import {resolveBossTurn,ultimate} from './b3-abilities.mjs'
import * as original from './b4/inbox.mjs'
import {deal} from './b7-trio.mjs'

const {inbox}=original
const effects=s=>({discard:s.removed??[],redirect:s.redirect??null,
 weakPower:s.weakPower??3,perBlock:s.perBlock,guard:s.guard})


// The archived replays use B4 unchanged. New encounters supply the same
// profile to a cast's target check, the opening discard and the real strike.
export function inboxActions(profile=()=>original){
// before, openingLife and openingHand are fixed. A paid card may still
// weaken the incoming attack or change its recipient by redirection.
function inboxIntent(s){
 if(s.outcome!=='active')return null
 const {heroes:h}=s
 return profile(s).intent({...s.opening,boss:h.boss,e:h.energy,life:h.team.map(t=>t.hp)},effects(s))
}

function choose(s,ids){
 if(s.removed!==null||!Array.isArray(ids))throw Error('Neplatné alebo oneskorené odhodenie')
 const {hand}=profile(s).intent(s.opening,{discard:ids})
 const round={...s.heroes.round,handLimit:hand.cardLimit}
 return {...s,heroes:{...s.heroes,hand:hand.kept,round},removed:hand.discarded,
  discard:s.discard.concat(hand.discarded)}
}

function end(s){
 const {heroes,opening,result}=resolveBossTurn(s.heroes,profile(s),s.opening,effects(s),
  {energy:4-s.loan,regen:s.regen})
 const next=deal(heroes,s.rng,s.heroes.pile,s.discard.concat(s.heroes.hand),!!opening,inbox.openingLimit)
 if(opening){
  const owners=new Map(s.deck.map(c=>[c.key,byId.get(c.id).heroId]))
  opening.openingHand=heroes.hand.map(id=>({id,owner:heroes.team.findIndex(h=>h.id===owners.get(id))}))
  heroes.round.handLimit=inbox.handLimit-opening.spam
 }
 return {state:{...next,opening,deck:s.deck,outcome:result.outcome,removed:null,previousDirect:0},result}
}

// Keep the actual next deal. B4 rotates its intent from the absolute turn
// and the previous flood's spam count, including across a phase change.
function stepInboxFight(state,move){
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
 }else next=castModelCard(s,move,profile(s),effects,inboxIntent)
 if(!next.heroes.boss){
  next.opening=null
  next.outcome='win'
 }
 return {state:next,result:null}
}

 return {intent:inboxIntent,step:stepInboxFight}
}
