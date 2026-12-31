// First encounter beyond v21. Rebuild the first two battles from decisions,
// then let B5 settle the second choice against the actual Keeper survivors.
import {isDeepStrictEqual as same} from 'node:util'
import {routeFor} from './b1-routes.mjs'
import {byId,cardsForHero} from './b2-cards.mjs'
import {begin} from './b3-abilities.mjs'
import {partyOptions} from './b3-parties.mjs'
import {inbox,intent} from './b4/inbox.mjs'
import {rewardOptions,prepareTeam} from './b5/rewards.mjs'
import {beginAttempt} from './b5/retry.mjs'
import {replayAttempts} from './b7-keeper-retry.mjs'
import {makeArena} from './k14-arena.mjs'
import {keeperSeed} from './k16-match.mjs'

export const rules='B7.2a/inbox-entry/model/1'
const arena=makeArena()
const key=id=>byId.get(id).key
export const rewardFor=order=>order.replace
 ?{kind:'NEW',key:key(order.cardId),replace:key(order.replace)}
 :{kind:'II',key:key(order.cardId)}

// Keep the campaign seed on the ticket. Take two deterministic steps from
// Hydra, independent of how many cards or retries the earlier fights took.
// Shuffle physical B2 slots before looking up the equipped cards.
function deal(economy){
 const {campaignNo,entry:{team},health,wins}=economy
 const seed=wins.at(-1).seed
 const {rng}=arena.begin(2,keeperSeed(keeperSeed(seed)))
 const discard=team.flatMap(id=>cardsForHero(id).filter(c=>c.kind==='base').map(c=>c.key))
 const board={b:2,turn:1,boss:inbox.maxHp,life:team.map(id=>health[id].hp),e:4,charge:0,
  hand:[],pile:[],discard,rng}
 arena.draw(board,inbox.openingLimit)
 const attempt=beginAttempt(economy,{campaignNo,boss:3,seed,team},board)
 if(!attempt.result)throw Error('B5 · '+attempt.reason)
 return attempt
}

// Intent depends on the paid lineup and equipped hand. Derive it from the
// B5 entry instead of caching an announcement across reward revisions.
export function inboxOpening({board,battle:{team},deck:slots,max}){
 const deck=slots.map(card=>({...card,key:key(card.id)}))
 const active=new Map(deck.map(c=>[c.slot,c.key]))
 const owner=new Map(deck.map(c=>[c.key,team.indexOf(byId.get(c.id).heroId)]))
 const stats=values=>Object.fromEntries(team.map((id,i)=>[id,values[i]]))
 const {life,boss,turn,e,charge,rng}=board
 const heroes=begin(team,{hp:stats(life),maxHp:stats(max),boss,maxBoss:boss,energy:e,charge,
  hand:board.hand.map(k=>active.get(k)),pile:board.pile.map(k=>active.get(k))})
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
  const {state:attempt,result}=deal(paid.state)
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
