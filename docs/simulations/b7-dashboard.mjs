// B7.3b · One log of decisions from the paid fourth encounter.
import {isDeepStrictEqual as same} from 'node:util'
import {byId} from './b2-cards.mjs'
import {ultimate} from './b3-abilities.mjs'
import * as model from './b4/dashboard.mjs'
import {startDashboard} from './b7-dashboard-entry.mjs'
import {castModelCard} from './b7-model-cards.mjs'

export const rules='B7.3b/dashboard-cards/model/1'
const effects=s=>({redirect:s.redirect??null,weakPower:s.weakPower??3,perBlock:s.perBlock,guard:s.guard})
const health=h=>h.team.map(t=>t.hp)
const current=(opening,h)=>({...opening,boss:h.boss,ward:h.ward,life:health(h),e:h.energy,sh:h.team.map(t=>t.shield)})

export function dashboardBattle({deck,first}){
 return {...structuredClone(first),deck:structuredClone(deck),previousDirect:0}
}

export function dashboardIntent(s){
 return s.outcome==='active'?model.intent(current(s.opening,s.heroes),effects(s)):null
}

const offensive=new Set(['chronos','ember','hex','volt','nox'])
export function canAim(s,key){
 if(/^![012]$/.test(key))return offensive.has(s.heroes.team[Number(key[1])].id)
 const slot=s.deck.find(c=>c.key===key)
 if(!slot)return false
 const card=byId.get(slot.id)
 return card.target==='boss'&&!['weaken','burn'].includes(card.effect)
}

// Route one immediate hit at a time through B4. The extra hits of a chain
// stop at the destroyed crystal. Passive damage and detonation stay on boss.
function play(s,move){
 const [key,aim]=move
 const attack=canAim(s,key)
 if(attack&&(move.length!==2||!dashboardIntent(s).playerTargets.includes(aim)))
  throw Error('Neplatný cieľ útoku')
 const hits=[]
 let opening=s.opening
 function impact(h,target,amount,bypass=false){
  if(!amount||!h.boss||(target!=='boss'&&!opening.crystals[target]))return
  const {after,...report}=model.applyHit(current(opening,h),{target,amount,bypass:target==='boss'&&bypass})
  hits.push({...report,amount})
  opening=after
  h.boss=after.boss
  h.ward=after.ward
 }
 const combat={
  crystal:attack&&aim!=='boss',
  strike:(h,n,pierce)=>impact(h,aim,n,pierce),
  secondary:(h,n,pierce)=>impact(h,'boss',n,pierce)
 }
 let next
 if(/^![012]$/.test(key)){
  if(!attack&&move.length!==1)throw Error('Podporná ulti nemá cieľ útoku')
  const actor=s.heroes.team[Number(key[1])]
  next={...s,heroes:ultimate(s.heroes,actor.id,combat),previousDirect:0}
 }else next=castModelCard(s,attack?[key]:move,model,effects,dashboardIntent,combat)
 if(next.heroes.boss){
  next.opening=current({...opening,weak:next.opening.weak},next.heroes)
 }else{
  next.opening=null
  next.outcome='win'
 }
 return {state:next,result:null,hits}
}

export function stepDashboardCard(s,move){
 if(s.outcome!=='active')throw Error('Súboj sa už skončil')
 if(!Array.isArray(move)||typeof move[0]!=='string')throw Error('Neplatná akcia')
 return play(s,move)
}

export function replayDashboard(record){
 if(record?.rules!==rules||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))throw Error('Neplatný záznam Dashboardu')
 const initial=dashboardBattle(startDashboard(record.entry)),steps=[]
 let final=initial
 for(const move of record.moves){
  const step=stepDashboardCard(final,move)
  steps.push(step)
  final=step.state
 }
 return {initial,steps,final}
}
