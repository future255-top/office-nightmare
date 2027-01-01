import {deal} from './b7-trio.mjs'
import {resolveBossTurn,ultimate} from './b3-abilities.mjs'
import * as original from './b4/dashboard.mjs'
import {castModelCard,canAim} from './b7-model-cards.mjs'


const effects=s=>({redirect:s.redirect??null,weakPower:s.weakPower??3,perBlock:s.perBlock,guard:s.guard})
const health=h=>h.team.map(t=>t.hp)
const current=(opening,h)=>({...opening,boss:h.boss,ward:h.ward,life:health(h),e:h.energy,sh:h.team.map(t=>t.shield)})

// The same B3 and B4 transitions serve archived replays and current
// contracts. The supplied profile prices one announced attack per turn.
export function dashboardActions(profile=()=>original){
 function dashboardIntent(s){
  return s.outcome==='active'?profile(s).intent(current(s.opening,s.heroes),effects(s)):null
 }

 // Route one immediate hit at a time through B4. The extra hits of a chain
 // stop at the destroyed crystal. Passive damage and detonation stay on boss.
 function play(s,move){
  const model=profile(s)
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
  let blockedCombo=null
  const combat={
   // Suppress only the first positive synergy. Standalone effects, hero
   // passives and the cost of the action still resolve normally.
   combo(value){
    if(!value||!s.blockFirstCombo||blockedCombo)return value
    // A first hit may already have shattered the selected crystal.
    if(attack&&aim!=='boss'&&!opening.crystals[aim])return 0
    blockedCombo=key
    return 0
   },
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
  if(blockedCombo)next.blockFirstCombo=false
  return {state:next,result:null,hits,...(blockedCombo?{blockedCombo}:{})}
 }

 function stepDashboardCard(s,move){
  if(s.outcome!=='active')throw Error('Súboj sa už skončil')
  if(!Array.isArray(move)||typeof move[0]!=='string')throw Error('Neplatná akcia')
  return play(s,move)
 }

 // The B3/B4 bridge resolves fire, retaliation, repair and the energy
 // penalty once. Draw only from cards belonging to the actual survivors.
 function respond(s){
  const {heroes,opening,result}=resolveBossTurn(s.heroes,profile(s),s.opening,effects(s),
   {energy:4-s.loan,regen:s.regen})
  const next=deal(heroes,s.rng,s.heroes.pile,s.discard.concat(s.heroes.hand),!!opening)
  const state={...next,opening,deck:s.deck,outcome:result.outcome,previousDirect:0,
   blockFirstCombo:result.next.blockFirstCombo}
  return {state,result,hits:[]}
 }

 function stepDashboardCycle(s,move){
  if(s.outcome!=='active')throw Error('Súboj sa už skončil')
  if(s.heroes.turn>original.dashboard.cycle.length)throw Error('Úvodný cyklus sa už skončil')
  return stepDashboardFight(s,move)
 }

 function stepDashboardFight(s,move){
  if(s.outcome!=='active')throw Error('Súboj sa už skončil')
  if(Array.isArray(move)&&move.length===1&&move[0]==='end')return respond(s)
  return stepDashboardCard(s,move)
 }

 return {intent:dashboardIntent,card:stepDashboardCard,cycle:stepDashboardCycle,step:stepDashboardFight}
}
