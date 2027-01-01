import {encounterDeal} from './encounter-deal.mjs'
import {poolIds,openingProgress,routeIds} from './opening-rewards.mjs'
import {prepareCards} from './progression.mjs'
import {partyOptions} from '../../docs/simulations/b3-parties.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {parties} from '../../docs/simulations/k15-rules.mjs'
import {inbox} from '../../docs/simulations/b4/inbox.mjs'
import {inboxRules} from '../live/inbox-rules.mjs'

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
 const {state,seed,aid}=encounterDeal(p,loadout,{stage:3,maximum:inbox.maxHp,size:inbox.openingLimit,attempt,choice})
 state.removed=null
 state.opening.spam=0
 state.opening.openingHand=state.heroes.hand.map(id=>({id,owner:loadout.team.indexOf(byKey.get(id).heroId)}))
 const rules=inboxRules(p.difficulty,seed)
 const battle=rules.announce(state)
 return {battle,announcement:rules.intent(battle),seed,aid}
}
