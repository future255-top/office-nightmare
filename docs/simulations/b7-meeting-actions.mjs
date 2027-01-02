import {cards} from './b2-cards.mjs'
import {deal} from './b7-trio.mjs'
import {ultimate,resolveBossTurn} from './b3-abilities.mjs'
import * as model from './b4/meeting.mjs'
import {castModelCard} from './b7-model-cards.mjs'
import {modelMoves} from './b7-model-moves.mjs'

// Shared with the campaign. Supply the actual boss rules per state while
// retaining the original B7 agenda and priority of eligible speakers.
export function meetingActions(profile=()=>model,maximum=model.meeting.maxHp){
 const same=(a,b)=>Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i])
 const owners=new Map(cards.map(c=>[c.key,c.heroId]))
 const effects=s=>({redirect:s.redirect??null,weakPower:s.weakPower??3,perBlock:s.perBlock,guard:s.guard})
 const current=(opening,h)=>({...opening,boss:h.boss,e:h.energy,ward:h.ward,
  life:h.team.map(t=>t.hp),sh:h.team.map(t=>t.shield)})

 function meetingIntent(s){
  return s.outcome==='active'?profile(s).intent(current(s.opening,s.heroes),effects(s)):null
 }

 function owner(h,key){
  return /^![012]$/.test(key)?Number(key[1]):h.team.findIndex(t=>t.id===owners.get(key))
 }

 // Include only actions payable now, with an actual target or legal draw.
 // The end-turn option is always separate from the speaking order.
 function options(s){
  const moves=modelMoves(s)
  const slots=moves.map(([k])=>owner(s.heroes,k))
  const candidates=[...new Set(slots)]
  const ready=model.allowed(s.opening,candidates,maximum)
  return {candidates,moves:moves.filter((_,i)=>ready.includes(slots[i]))}
 }
 function meetingMoves(s){
  return s.outcome==='active'?options(s).moves:[]
 }

 function stepMeetingCard(s,move){
  if(s.outcome!=='active')throw Error('Súboj sa už skončil')
  if(!Array.isArray(move)||typeof move[0]!=='string')throw Error('Neplatná akcia')
  const {moves,candidates}=options(s)
  if(!moves.some(m=>same(m,move)))throw Error('Nedostupná akcia alebo poradie hrdinu')
  const [key]=move,slot=owner(s.heroes,key),actor=s.heroes.team[slot].id
  const opening=model.speak(s.opening,slot,candidates,maximum)
  let next
  if(key.startsWith('!')){
   next={...s,heroes:ultimate(s.heroes,actor),previousHero:null,previousDirect:0}
  }else{
   next=castModelCard(s,move,profile(s),effects,meetingIntent)
   next.previousHero=actor
  }
  if(next.heroes.boss)next.opening=current({...opening,weak:next.opening.weak},next.heroes)
  else{
   next.opening=null
   next.outcome='win'
  }
  return {state:next,result:null,speaker:slot}
 }

 function stepMeetingFight(s,move){
  if(s.outcome!=='active')throw Error('Súboj sa už skončil')
  if(!same(move,['end']))return stepMeetingCard(s,move)
  const {heroes,opening,result}=resolveBossTurn(s.heroes,profile(s),s.opening,effects(s),
   {energy:4-s.loan,regen:s.regen})
  const next=deal(heroes,s.rng,s.heroes.pile,s.discard.concat(s.heroes.hand),!!opening)
  return {state:{...next,opening,deck:s.deck,outcome:result.outcome,
   previousHero:null,previousDirect:0},result}
 }
 return {intent:meetingIntent,moves:meetingMoves,card:stepMeetingCard,step:stepMeetingFight}
}
