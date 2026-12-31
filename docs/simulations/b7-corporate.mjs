import {isDeepStrictEqual as same} from 'node:util'
import {byId} from './b2-cards.mjs'
import {ultimate} from './b3-abilities.mjs'
import * as model from './b4/corporate.mjs'
import {castModelCard} from './b7-model-cards.mjs'
import {modelMoves} from './b7-model-moves.mjs'
import {startCorporate} from './b7-corporate-entry.mjs'

export const rules='B7.9b/corporate-cards/model/1'
const effects=s=>({redirect:s.redirect??null,weakPower:s.weakPower??3,
 perBlock:s.perBlock,guard:s.guard,lastActor:s.lastActor})
const current=(opening,h)=>({...opening,boss:h.boss,e:h.energy,ward:h.ward,
 life:h.team.map(t=>t.hp),sh:h.team.map(t=>t.shield)})

export function corporateBattle({first,deck}){
 return {...structuredClone(first),deck:structuredClone(deck),lastActor:null,previousHero:null,previousDirect:0}
}
export function corporateIntent(s){
 return s.outcome==='active'?model.intent(current(s.opening,s.heroes),effects(s)):null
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

export function replayCorporate(record){
 if(rules!==record?.rules||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))throw Error('Neplatný záznam finále')
 const apply=stepCorporateCard
 const initial=corporateBattle(startCorporate(record.entry)),steps=[]
 let final=initial
 for(const move of record.moves){
  const step=apply(final,move)
  steps.push(step)
  final=step.state
 }
 return {initial,steps,final}
}
