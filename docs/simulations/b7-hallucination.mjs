import {isDeepStrictEqual as same} from 'node:util'
import {byId} from './b2-cards.mjs'
import {ultimate,cardCost,limits,resolveBossTurn} from './b3-abilities.mjs'
import {deal} from './b7-trio.mjs'
import {withMirror} from './b7-hallucination-entry.mjs'
import * as model from './b4/hallucination.mjs'
import {castModelCard} from './b7-model-cards.mjs'
import {modelMoves} from './b7-model-moves.mjs'
import {startHallucination} from './b7-hallucination-entry.mjs'

export const rules='B7.8b/hallucination-cards/model/1'
export const cycleRules='B7.8c/hallucination-cycle/model/1'
export const fightRules='B7.8d/hallucination-fight/model/1'
const effects=s=>({redirect:s.redirect??null,weakPower:s.weakPower??3,
 perBlock:s.perBlock,guard:s.guard})
const current=(opening,h)=>({...opening,boss:h.boss,e:h.energy,ward:h.ward,
 life:h.team.map(t=>t.hp),sh:h.team.map(t=>t.shield)})

export function hallucinationBattle({first,deck}){
 return {...structuredClone(first),deck:structuredClone(deck),previousHero:null,previousDirect:0}
}
export function hallucinationIntent(s){
 return s.outcome==='active'?model.intent(current(s.opening,s.heroes),effects(s)):null
}

export function hallucinationCost(s,key){
 return key.startsWith('!')?limits.cost:cardCost(s.heroes,key,{surcharge:hallucinationIntent(s).extra})
}
export function hallucinationMoves(s){
 const plan=hallucinationIntent(s)
 if(!plan)return []
 if(!plan.pending)return modelMoves(s).filter(([key])=>hallucinationCost(s,key)<=s.heroes.energy)
 const {cards,copies}=model.offer(s.opening)
 const moves=[['mirror',[]]]
 for(let i=0;i<cards.length;i++){
  moves.push(['mirror',[i]])
  if(copies===2)for(let j=i+1;j<cards.length;j++)moves.push(['mirror',[i,j]])
 }
 return moves
}

// Compute resistance on the cumulative direct damage of one cast.
// Passive damage and fire are resolved independently by B3.
export function stepHallucinationCard(s,move){
 if(s.outcome!=='active')throw Error('Súboj sa už skončil')
 if(!hallucinationMoves(s).some(m=>same(m,move)))throw Error('Neplatný výber, karta, cieľ alebo ulti')
 const [key]=move
 if(key==='mirror'){
  const {after}=model.identify(s.opening,move[1])
  return {state:{...s,opening:after},result:null}
 }
 const ulti=key.startsWith('!')
 const owner=ulti?Number(key[1]):s.heroes.team.findIndex(t=>t.id===byId.get(s.deck.find(c=>c.key===key).id).heroId)
 const actor=s.heroes.team[owner].id
 const spec={owner,key,ultimate:ulti,cost:ulti?limits.cost:cardCost(s.heroes,key)}
 let total=0,quote=model.play(s.opening,spec)
 const combat={surcharge:quote.extra,strike(h,n,pierce=false){
  total+=n
  const previous=quote.resisted
  quote=model.play(s.opening,{...spec,amount:total})
  const damage=n-(quote.resisted-previous)
  const blocked=pierce?0:Math.min(h.ward,damage)
  h.ward-=blocked
  h.boss=Math.max(0,h.boss-damage+blocked)
 }}
 const next=ulti?
  {...s,heroes:ultimate(s.heroes,actor,combat),previousHero:null,previousDirect:0}:
  {...castModelCard(s,move,model,effects,hallucinationIntent,combat),previousHero:actor}
 if(next.heroes.boss)next.opening=current({...quote.after,weak:next.opening.weak},next.heroes)
 else{
  next.opening=null
  next.outcome='win'
 }
 return {state:next,result:null}
}

export function stepHallucinationFight(s,move){
 if(s.outcome!=='active')throw Error('Súboj sa už skončil')
 if(!same(move,['end']))return stepHallucinationCard(s,move)
 if(hallucinationIntent(s).pending)throw Error('Najprv potvrď výber odrazov')
 const {heroes,opening,result}=resolveBossTurn(s.heroes,model,s.opening,effects(s),
  {energy:4-s.loan,regen:s.regen})
 const next=deal(heroes,s.rng,s.heroes.pile,s.discard.concat(s.heroes.hand),!!opening)
 return {state:{...next,opening:withMirror(opening,{...next,deck:s.deck}),deck:s.deck,outcome:result.outcome,
  previousHero:null,previousDirect:0},result}
}
export function stepHallucinationCycle(s,move){
 if(s.heroes.turn>model.hallucination.cycle.length)throw Error('Úvodný cyklus sa už skončil')
 return stepHallucinationFight(s,move)
}

export function replayHallucination(record){
 if(![rules,cycleRules,fightRules].includes(record?.rules)||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))throw Error('Neplatný záznam deviateho boja')
 const apply=record.rules===fightRules?stepHallucinationFight:record.rules===cycleRules?stepHallucinationCycle:stepHallucinationCard
 const initial=hallucinationBattle(startHallucination(record.entry)),steps=[]
 let final=initial
 for(const move of record.moves){
  const step=apply(final,move)
  steps.push(step)
  final=step.state
 }
 return {initial,steps,final}
}
