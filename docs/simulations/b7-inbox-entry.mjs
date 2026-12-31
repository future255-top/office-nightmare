// First encounter beyond v21. Rebuild the first two battles from decisions,
// then let B5 settle the second choice against the actual Keeper survivors.
import {isDeepStrictEqual as same} from 'node:util'
import {routeFor} from './b1-routes.mjs'
import {byId} from './b2-cards.mjs'
import {dealModel,modelParty} from './b7-model-entry.mjs'
import {partyOptions} from './b3-parties.mjs'
import {inbox,intent} from './b4/inbox.mjs'
import {rewardOptions,prepareTeam} from './b5/rewards.mjs'
import {replayAttempts} from './b7-keeper-retry.mjs'

export const rules='B7.2a/inbox-entry/model/1'
const key=id=>byId.get(id).key
export const rewardFor=order=>order.replace
 ?{kind:'NEW',key:key(order.cardId),replace:key(order.replace)}
 :{kind:'II',key:key(order.cardId)}

// Intent depends on the paid lineup and equipped hand. Derive it from the
// B5 entry instead of caching an announcement across reward revisions.
export function inboxOpening(entry){
 const {board,battle:{team}}=entry
 const {deck,heroes}=modelParty(entry)
 const {life,boss,turn,e,rng}=board
 const owner=new Map(deck.map(c=>[c.key,team.indexOf(byId.get(c.id).heroId)]))
 const openingHand=heroes.hand.map(id=>({id,owner:owner.get(id)}))
 const opening={turn,boss,before:boss,life:[...life],openingLife:[...life],sh:heroes.team.map(h=>h.shield),
  e,ward:heroes.ward,weak:false,spam:0,openingHand}
 const first={heroes,opening,rng,discard:[],loan:0,perBlock:0,outcome:'active'}
 return {deck,first,announcement:intent(opening)}
}

export function prepareInbox(keeper){
 const {phase,economy}=replayAttempts(keeper)
 if(phase!=='won')throw Error('Inbox vyžaduje víťazstvo nad Keeperom')
 const route=routeFor(keeper.entry.hydra.rescue)
 const teams=partyOptions(route,2,{mode:'model',health:economy.health}).map(t=>t.members)

 // B3 lists each trio once. B5 and the fight keep the chosen slot order.
 function offers(team){
  if(!Array.isArray(team)||team.length!==3||!teams.some(ids=>ids.every(id=>team.includes(id))))
   throw Error('Neplatná zostava pre Inbox')
  return rewardOptions(economy,team).options
 }
 function pick(team,reward,type){
  const found=offers(team).find(({order})=>same(rewardFor(order),reward))
  if(!found)throw Error('Neplatná odmena po Keeperovi')
  const paid=prepareTeam(economy,{type,campaignNo:economy.campaignNo,boss:2,
   roster:'model',team,orders:[found.order]})
  if(!paid.result)throw Error('B5 · '+paid.reason)
  return paid
 }
 function start(team,reward){
  const paid=pick(team,reward,'confirm')
  const {state:attempt,result}=dealModel(paid.state,3,inbox.maxHp,inbox.openingLimit)
  return {route:[...route],plan:paid.result,attempt,ticket:result.ticket,...inboxOpening(result)}
 }
 return {teams:structuredClone(teams),rewards:team=>offers(team).map(({order})=>rewardFor(order)),
  preview:(team,reward)=>pick(team,reward,'preview').result,start}
}

export function startInbox(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['keeper','reward','rules','team']))
  throw Error('Neplatný záznam alebo verzia pravidiel')
 return prepareInbox(record.keeper).start(record.team,record.reward)
}
