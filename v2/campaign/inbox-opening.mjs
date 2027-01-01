import {poolIds,openingProgress,routeIds} from './opening-rewards.mjs'
import {prepareCards} from './progression.mjs'
import {partyOptions} from '../../docs/simulations/b3-parties.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {parties} from '../../docs/simulations/k15-rules.mjs'
import {limit} from '../../docs/simulations/k29-injury.mjs'
import {makeArena} from '../../docs/simulations/k14-arena.mjs'
import {begin} from '../../docs/simulations/b3-abilities.mjs'
import {inbox,contractIntent} from '../../docs/simulations/b4/inbox.mjs'
import {encounterScale,contract} from '../live/contracts.mjs'
import {fightSeed,noviceTarget} from '../live/opening-tactics.mjs'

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
 if(!ready(p)||p.phase!=='inboxOpening'||!p.inbox||typeof p.inbox.inactive!=='object'||
   Object.keys(p.inbox).length!==2)return null
 return previewInbox({...p,phase:'done'},p.inbox.team,p.inbox.inactive)
}
export function validInbox(p){
 return p.phase==='inboxOpening'?!!selected(p):p.inbox===undefined
}
// Reconstruct from the confirmed choices. No mutable combat state or copy
// of the draw is stored at this checkpoint, which precedes the first action.
export function inboxEntry(p){
 const loadout=selected(p)
 if(!loadout)return null
 const {team,active,life}=loadout
 const slots=active.map(({key,tier})=>{
  const {id,heroId}=byKey.get(key)
  return {id,tier,owner:heroId,slot:key,key}
 })
 const seed=fightSeed(p.run.seed,3)
 const draw={hand:[],pile:[],discard:slots.map(c=>c.key),rng:Math.imul(seed*37+3,2654435761)>>>0}
 shuffle.draw(draw,inbox.openingLimit)
 const scale=encounterScale(p.difficulty),boss=scale.health(inbox.maxHp)
 const hp=Object.fromEntries(team.map((id,i)=>[id,life[i]]))
 const max=team.map(id=>limit(p.pool[poolIds(p).indexOf(id)]))
 const maxHp=Object.fromEntries(team.map((id,i)=>[id,max[i]]))
 const heroes=begin(team,{hp,maxHp,boss,maxBoss:boss,energy:4,hand:draw.hand,pile:draw.pile})
 const openingHand=draw.hand.map(id=>({id,owner:team.indexOf(byKey.get(id).heroId)}))
 const opening={turn:1,boss,before:boss,life,openingLife:life.slice(),sh:[0,0,0],e:4,ward:0,weak:false,spam:0,openingHand}
 const base=contractIntent(opening,{},boss)
 // C3-live subtracts one from a normal single-target attack, before
 // difficulty rounding. The opening is always the first flood.
 const force=scale.strike(base.force-1)
 const redirect=noviceTarget(seed,1,life,max,base.target[0],force,contract(p.difficulty).redirect)
 const target=redirect===undefined?base.target:[redirect]
 const announcement={...base,target,force,forces:life.map((_,i)=>target.includes(i)?force:0)}
 const battle={heroes,opening,rng:draw.rng,discard:[],loan:0,perBlock:0,outcome:'active',deck:slots,removed:null,previousDirect:0}
 if(redirect!==undefined)battle.redirect=redirect
 return {battle,announcement}
}
