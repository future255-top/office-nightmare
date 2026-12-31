import {isDeepStrictEqual as same} from 'node:util'
import {byId} from './b2-cards.mjs'
import {cardCost,limits,ultimate,resolveBossTurn} from './b3-abilities.mjs'
import * as model from './b4/sas.mjs'
import {castModelCard,canAim} from './b7-model-cards.mjs'
import {deal} from './b7-trio.mjs'
import {startSas} from './b7-sas-entry.mjs'

export const rules='B7.5b/sas-cards/model/1'
export const cycleRules='B7.5c/sas-cycle/model/1'
export const fightRules='B7.5d/sas-fight/model/1'
const effects=s=>({redirect:s.redirect??null,weakPower:s.weakPower??3,
 perBlock:s.perBlock,guard:s.guard})
const current=(opening,h)=>({...opening,boss:h.boss,e:h.energy,ward:h.ward,
 life:h.team.map(t=>t.hp),sh:h.team.map(t=>t.shield)})

export function sasBattle({first,deck}){
 return {...structuredClone(first),deck:structuredClone(deck),previousHero:null,previousDirect:0}
}
export function sasIntent(s){
 return s.outcome==='active'?model.intent(current(s.opening,s.heroes),effects(s)):null
}

// Quote the discounted cost before effects. Only the surcharge goes into
// B3 so cost, charge, last-energy triggers and the preview use one price.
function quote(s,key){
 if(s.outcome!=='active')throw Error('Súboj sa už skončil')
 if(typeof key!=='string')throw Error('Neplatná karta')
 const h=s.heroes,ulti=/^![012]$/.test(key)
 const base=ulti?limits.cost:cardCost(h,key)
 const slot=s.deck.find(c=>c.key===key)
 const owner=ulti?Number(key[1]):h.team.findIndex(t=>t.id===byId.get(slot.id).heroId)
 const price=model.cost(current(s.opening,h),{owner,cost:base,ultimate:ulti})
 return {price,surcharge:price-base,owner,ulti}
}
export function sasCost(s,key){
 return quote(s,key).price
}

export function stepSasCard(s,move){
 if(!Array.isArray(move)||typeof move[0]!=='string')throw Error('Neplatná akcia')
 const [key,aim]=move
 const {price,surcharge,owner,ulti}=quote(s,key)
 const attack=canAim(s,key)
 if(attack&&(move.length!==2||!sasIntent(s).playerTargets.includes(aim)))
  throw Error('Neplatný cieľ útoku')
 const hits=[]
 let opening=s.opening
 function impact(h,target,amount,bypass=false){
  if(!amount||!h.boss)return
  const now=current(opening,h)
  if(target!=='boss'&&!model.intent(now).playerTargets.includes(target))return
  const {after,...report}=model.applyHit(now,{target,amount,bypass:target==='boss'&&bypass})
  hits.push({...report,amount})
  opening=after
  h.boss=after.boss
  h.ward=after.ward
 }
 const combat={
  surcharge,
  // B3 treats both crystals and minions as targets without a boss ward.
  crystal:attack&&aim!=='boss',
  strike:(h,n,pierce)=>impact(h,aim,n,pierce),
  secondary:(h,n,pierce)=>impact(h,'boss',n,pierce)
 }
 const actor=s.heroes.team[owner].id
 let next
 if(ulti){
  if(!attack&&move.length!==1)throw Error('Podporná ulti nemá cieľ útoku')
  next={...s,heroes:ultimate(s.heroes,actor,combat),previousHero:null,previousDirect:0}
 }else{
  next=castModelCard(s,attack?[key]:move,model,effects,sasIntent,combat)
  next.previousHero=actor
 }
 if(next.heroes.boss)next.opening=current({...opening,weak:next.opening.weak},next.heroes)
 else{
  next.opening=null
  next.outcome='win'
 }
 return {state:next,result:null,hits,price}
}

function respond(s){
 const {heroes,opening,result}=resolveBossTurn(s.heroes,model,s.opening,effects(s),
  {energy:4-s.loan,regen:s.regen})
 const next=deal(heroes,s.rng,s.heroes.pile,s.discard.concat(s.heroes.hand),!!opening)
 return {state:{...next,opening,deck:s.deck,outcome:result.outcome,
  previousHero:null,previousDirect:0},result,hits:[]}
}

export function stepSasCycle(s,move){
 if(s.outcome!=='active')throw Error('Súboj sa už skončil')
 if(s.heroes.turn>model.sas.cycle.length)throw Error('Úvodný cyklus sa už skončil')
 return stepSasFight(s,move)
}

export function stepSasFight(s,move){
 if(s.outcome!=='active')throw Error('Súboj sa už skončil')
 if(Array.isArray(move)&&move.length===1&&move[0]==='end')return respond(s)
 return stepSasCard(s,move)
}

export function replaySas(record){
 if(![rules,cycleRules,fightRules].includes(record?.rules)||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))throw Error('Neplatný záznam SAS')
 const advance=record.rules===fightRules?stepSasFight:
  record.rules===cycleRules?stepSasCycle:stepSasCard
 const initial=sasBattle(startSas(record.entry)),steps=[]
 let final=initial
 for(const move of record.moves){
  const step=advance(final,move)
  steps.push(step)
  final=step.state
 }
 return {initial,steps,final}
}
