import {isDeepStrictEqual as same} from 'node:util'
import {byId} from './b2-cards.mjs'
import {deal} from './b7-trio.mjs'
import {ultimate,resolveBossTurn} from './b3-abilities.mjs'
import * as model from './b4/corporate.mjs'
import {castModelCard} from './b7-model-cards.mjs'
import {modelMoves} from './b7-model-moves.mjs'
import {startCorporate} from './b7-corporate-entry.mjs'

export const rules='B7.9b/corporate-cards/model/1'
export const cycleRules='B7.9c/corporate-cycle/model/1'
export const fightRules='B7.9d/corporate-fight/model/1'
const effects=s=>({cover:s.cover,redirect:s.redirect??null,weakPower:s.weakPower??3,
 perBlock:s.perBlock,guard:s.guard,lastActor:s.lastActor})
const current=(opening,h)=>({...opening,boss:h.boss,e:h.energy,ward:h.ward,
 life:h.team.map(t=>t.hp),sh:h.team.map(t=>t.shield)})

export function corporateBattle({first,deck}){
 return {...structuredClone(first),deck:structuredClone(deck),lastActor:null,previousHero:null,previousDirect:0}
}
// Preview the first dose only. B3 spends it once at the end of the turn.
function firstDose(h){
 const bonus=h.team.some(t=>t.id==='ember'&&t.hp)&&!h.round.triggered.includes('ember')
 return h.fire.length?h.fire[0]+Number(bonus):0
}
export function corporateIntent(s){
 return s.outcome==='active'?model.intent(current(s.opening,s.heroes),{...effects(s),tick:firstDose(s.heroes)}):null
}

// Record the confirmed caster, even when Aegis redirects the actual hit.
// The new target also matters to shields depending on the incoming attack.
export function stepCorporateCard(s,move){
 if(s.outcome!=='active')throw Error('Súboj sa už skončil')
 if(!modelMoves(s).some(m=>same(m,move)))throw Error('Neplatná karta, cieľ alebo ulti')
 const [key]=move,ulti=key.startsWith('!')
 const owner=ulti?Number(key[1]):s.heroes.team.findIndex(t=>t.id===byId.get(s.deck.find(c=>c.key===key).id).heroId)
 const actor=s.heroes.team[owner].id
 const next=ulti?
  {...s,heroes:ultimate(s.heroes,actor),previousHero:null,previousDirect:0}:
  {...castModelCard({...s,lastActor:owner},move,model,effects,corporateIntent),previousHero:actor}
 next.lastActor=owner
 if(next.heroes.boss)next.opening=current(next.opening,next.heroes)
 else{
  next.opening=null
  next.outcome='win'
 }
 return {state:next,result:null}
}

// The door is one decision, not a card. It spends no energy and does
// not change the actor, card order or RNG. Lethal fire needs no choice.
export function corporateCovers(s){
 if(!corporateIntent(s)?.pending)return []
 return [['cover','team'],...s.heroes.team.flatMap((t,i)=>t.hp?[['cover',i]]:[])]
}
export function stepCorporateFight(s,move){
 if(s.outcome!=='active')throw Error('Súboj sa už skončil')
 if(move?.[0]==='cover'){
  if(!corporateCovers(s).some(m=>same(m,move)))throw Error('Neplatná obrana dverí')
  return {state:{...s,cover:move[1]},result:null}
 }
 if(!same(move,['end']))return stepCorporateCard(s,move)
 const {heroes,opening,result}=resolveBossTurn(s.heroes,model,s.opening,effects(s),
  {energy:4-s.loan,regen:s.regen})
 const next=deal(heroes,s.rng,s.heroes.pile,s.discard.concat(s.heroes.hand),!!opening)
 return {state:{...next,opening,deck:s.deck,outcome:result.outcome,
  lastActor:null,previousHero:null,previousDirect:0},result}
}
export function stepCorporateCycle(s,move){
 if(s.heroes.turn>model.corporate.cycle.length)throw Error('Úvodný cyklus sa už skončil')
 return stepCorporateFight(s,move)
}

export function replayCorporate(record){
 if(![rules,cycleRules,fightRules].includes(record?.rules)||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))throw Error('Neplatný záznam finále')
 const apply=record.rules===fightRules?stepCorporateFight:record.rules===cycleRules?stepCorporateCycle:stepCorporateCard
 const initial=corporateBattle(startCorporate(record.entry)),steps=[]
 let final=initial
 for(const move of record.moves){
  const step=apply(final,move)
  steps.push(step)
  final=step.state
 }
 return {initial,steps,final}
}
