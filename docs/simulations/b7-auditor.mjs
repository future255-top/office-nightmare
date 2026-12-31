import {isDeepStrictEqual as same} from 'node:util'
import {byId} from './b2-cards.mjs'
import {deal} from './b7-trio.mjs'
import {ultimate,resolveBossTurn} from './b3-abilities.mjs'
import * as model from './b4/auditor.mjs'
import {castModelCard} from './b7-model-cards.mjs'
import {modelMoves} from './b7-model-moves.mjs'
import {startAuditor} from './b7-auditor-entry.mjs'

export const rules='B7.7b/auditor-cards/model/1'
export const cycleRules='B7.7c/auditor-cycle/model/1'
export const fightRules='B7.7d/auditor-fight/model/1'
const effects=s=>({redirect:s.redirect??null,weakPower:s.weakPower??3,
 perBlock:s.perBlock,guard:s.guard,actions:s.actions})
const current=(opening,h)=>({...opening,boss:h.boss,e:h.energy,ward:h.ward,
 life:h.team.map(t=>t.hp),sh:h.team.map(t=>t.shield)})

export function auditorBattle({first,deck}){
 return {...structuredClone(first),deck:structuredClone(deck),actions:[],previousHero:null,previousDirect:0}
}
export function auditorIntent(s){
 return s.outcome==='active'?model.intent(current(s.opening,s.heroes),effects(s)):null
}

// Only the confirmed ability enters the audit. Count the equipped key,
// even when its physical slot held a different card before a swap.
export function stepAuditorCard(s,move){
 if(s.outcome!=='active')throw Error('Súboj sa už skončil')
 if(!modelMoves(s).some(m=>same(m,move)))throw Error('Neplatná karta, cieľ alebo ulti')
 const [key]=move,ulti=key.startsWith('!')
 const owner=ulti?Number(key[1]):s.heroes.team.findIndex(t=>t.id===byId.get(s.deck.find(c=>c.key===key).id).heroId)
 const actor=s.heroes.team[owner].id
 const next=ulti?
  {...s,heroes:ultimate(s.heroes,actor),previousHero:null,previousDirect:0}:
  {...castModelCard(s,move,model,effects,auditorIntent),previousHero:actor}
 next.actions=s.actions.concat({owner,key})
 if(next.heroes.boss)next.opening=current(next.opening,next.heroes)
 else{
  next.opening=null
  next.outcome='win'
 }
 return {state:next,result:null}
}

export function stepAuditorFight(s,move){
 if(s.outcome!=='active')throw Error('Súboj sa už skončil')
 if(!same(move,['end']))return stepAuditorCard(s,move)
 const {heroes,opening,result}=resolveBossTurn(s.heroes,model,s.opening,effects(s),
  {energy:4-s.loan,regen:s.regen})
 const next=deal(heroes,s.rng,s.heroes.pile,s.discard.concat(s.heroes.hand),!!opening)
 return {state:{...next,opening,deck:s.deck,outcome:result.outcome,
  actions:[],previousHero:null,previousDirect:0},result}
}
export function stepAuditorCycle(s,move){
 if(s.heroes.turn>model.auditor.cycle.length)throw Error('Úvodný cyklus sa už skončil')
 return stepAuditorFight(s,move)
}

export function replayAuditor(record){
 if(![rules,cycleRules,fightRules].includes(record?.rules)||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))throw Error('Neplatný záznam auditu')
 const apply=record.rules===fightRules?stepAuditorFight:record.rules===cycleRules?stepAuditorCycle:stepAuditorCard
 const initial=auditorBattle(startAuditor(record.entry)),steps=[]
 let final=initial
 for(const move of record.moves){
  const step=apply(final,move)
  steps.push(step)
  final=step.state
 }
 return {initial,steps,final}
}
