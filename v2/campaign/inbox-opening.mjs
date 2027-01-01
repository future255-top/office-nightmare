import {poolIds,openingProgress,routeIds} from './opening-rewards.mjs'
import {prepareCards} from './progression.mjs'
import {partyOptions} from '../../docs/simulations/b3-parties.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {parties} from '../../docs/simulations/k15-rules.mjs'
import {limit} from '../../docs/simulations/k29-injury.mjs'
import {makeArena} from '../../docs/simulations/k14-arena.mjs'
import {begin} from '../../docs/simulations/b3-abilities.mjs'
import {inbox} from '../../docs/simulations/b4/inbox.mjs'
import {encounterScale} from '../live/contracts.mjs'
import {inboxRules} from '../live/inbox-rules.mjs'
import {chosenSupport} from '../live/opening-recovery.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'

const shuffle=makeArena()
const byKey=new Map(cards.map(c=>[c.key,c]))
export function inboxHealth(p){
 const ids=poolIds(p)
 const down=new Set(parties[p.run.team].filter((_,i)=>!p.run.s.life[i]))
 return Object.fromEntries(ids.map((id,i)=>[id,{hp:p.pool[i].hp,wound:p.pool[i].wound,down:down.has(i)}]))
}
const ready=p=>p?.mastery===true&&p.claims.length===2&&p.rescued.length===2
export function inboxTeams(p){
 if(!ready(p)||p.phase!=='done')return []
 return partyOptions(routeIds(p),2,{health:inboxHealth(p)}).map(c=>c.members.slice())
}
// Keep the player's slot order. No deal, seed, attack hint or suggested
// replacement is exposed while comparing equipment.
export function previewInbox(p,team,inactive={}){
 if(!Array.isArray(team)||team.length!==3||!inboxTeams(p).some(ids=>ids.every(id=>team.includes(id))))return null
 try{
  const {book}=openingProgress(p)
  const gear=prepareCards(book,team,{},inactive,p.discoveries)
  return {...gear,team:team.slice(),life:team.map(id=>p.pool[poolIds(p).indexOf(id)].hp)}
 }catch{return null}
}
function selected(p){
 if(!ready(p)||p.phase!=='inboxOpening'||!p.inbox||!Array.isArray(p.inbox.team)||!p.inbox.inactive||typeof p.inbox.inactive!=='object'||
   Object.keys(p.inbox).length!==2)return null
 return previewInbox({...p,phase:'done'},p.inbox.team,p.inbox.inactive)
}
export function validInbox(p){
 return p.phase==='inboxOpening'?!!selected(p):p.inbox===undefined
}
// Reconstruct from the confirmed choices. No mutable combat state or copy
// of the draw is stored at this checkpoint, which precedes the first action.
export function inboxEntry(p){
 const start=inboxAttempt(p,0)
 if(!start)return null
 const {battle,announcement}=start
 return {battle,announcement}
}
export function inboxAttempt(p,attempt,choice='none'){
 if(!Number.isSafeInteger(attempt)||attempt<0||!attempt&&choice!=='none')return null
 const loadout=selected(p)
 if(!loadout)return null
 const {team,active}=loadout
 const party=team.map(id=>p.pool[poolIds(p).indexOf(id)])
 const {life,aid,card:key}=chosenSupport(party,p.difficulty,choice,active.map(c=>c.key))
 const slots=active.map(({key,tier})=>{
  const {id,heroId}=byKey.get(key)
  return {id,tier,owner:heroId,slot:key,key}
 })
 const seed=fightSeed(p.run.seed,3,attempt)
 const draw={hand:[],pile:[],discard:slots.map(c=>c.key),rng:Math.imul(seed*37+3,2654435761)>>>0}
 shuffle.draw(draw,inbox.openingLimit)
 if(aid==='card'){
  if(!draw.hand.includes(key)){
   draw.pile[draw.pile.indexOf(key)]=draw.hand.pop()
   draw.hand.push(key)
  }
 }
 const energy=aid==='energy'?5:4
 const scale=encounterScale(p.difficulty),boss=scale.health(inbox.maxHp)
 const hp=Object.fromEntries(team.map((id,i)=>[id,life[i]]))
 const max=party.map(limit)
 const maxHp=Object.fromEntries(team.map((id,i)=>[id,max[i]]))
 const heroes=begin(team,{hp,maxHp,boss,maxBoss:boss,energy,hand:draw.hand,pile:draw.pile})
 const openingHand=draw.hand.map(id=>({id,owner:team.indexOf(byKey.get(id).heroId)}))
 const opening={turn:1,boss,before:boss,life,openingLife:life.slice(),sh:[0,0,0],e:energy,ward:0,weak:false,spam:0,openingHand}
 const state={heroes,opening,rng:draw.rng,discard:[],loan:0,perBlock:0,outcome:'active',deck:slots,removed:null,previousDirect:0}
 const rules=inboxRules(p.difficulty,seed)
 const battle=rules.announce(state)
 return {battle,announcement:rules.intent(battle),seed,aid}
}
