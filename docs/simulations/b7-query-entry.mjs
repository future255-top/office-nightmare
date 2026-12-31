// Confirm a fourth reward only for a continuing participant. When no
// legal card exists, require explicit null and submit no order to B5.
import {isDeepStrictEqual as same} from 'node:util'
import {partyOptions} from './b3-parties.mjs'
import {query,intent,opening as deal} from './b4/query.mjs'
import {prepareTeam,rewardOptions} from './b5/rewards.mjs'
import {settleDashboard} from './b7-dashboard-retry.mjs'
import {dealModel,modelParty} from './b7-model-entry.mjs'
import {rewardFor} from './b7-inbox-entry.mjs'

export const rules='B7.4a/query-entry/model/1'

export function queryOpening(entry){
 const {board,battle}=entry
 if(battle.boss!==5||board.b!==4||board.turn!==1||board.boss!==query.maxHp)
  throw Error('Neplatný vstup do piateho boja')
 const {deck,heroes}=modelParty(entry)
 const {turn,boss,life,e,rng}=board
 const opening={turn,boss,before:boss,life:[...life],openingLife:[...life],sh:heroes.team.map(h=>h.shield),
  e,ward:heroes.ward,weak:false,pendingDelete:false}
 const {kept,removed}=deal(opening,heroes.hand)
 heroes.hand=kept
 const first={heroes,opening,rng,discard:[],loan:0,perBlock:0,outcome:'active',removed,actionLoss:[]}
 return {deck,first,announcement:intent(opening)}
}

export function prepareQuery(dashboard){
 const {economy,route}=settleDashboard(dashboard)
 const teams=partyOptions(route,4,{health:economy.health}).map(t=>t.members)
 function offers(team){
  if(!Array.isArray(team)||team.length!==3||!teams.some(ids=>ids.every(id=>team.includes(id))))
   throw Error('Neplatná zostava pre Query Architecta')
  const {boss,options,reason}=rewardOptions(economy,team)
  if(boss!==4||(!options.length&&reason!=='no-eligible-card'))throw Error('Chýba štvrtá odmena')
  return options
 }
 function pick(team,reward,type){
  const options=offers(team)
  const found=options.find(({order})=>same(rewardFor(order),reward))
  if(!found&&(options.length||reward!==null))throw Error('Neplatná odmena po Dashboard Colossovi')
  const paid=prepareTeam(economy,{type,campaignNo:economy.campaignNo,boss:4,
   roster:'model',team,orders:found?[found.order]:[]})
  if(!paid.result)throw Error('B5 · '+paid.reason)
  return paid
 }
 function start(team,reward){
  const paid=pick(team,reward,'confirm')
  const {state:attempt,result}=dealModel(paid.state,5,query.maxHp)
  return {route:[...route],plan:paid.result,attempt,ticket:result.ticket,...queryOpening(result)}
 }
 return {teams:structuredClone(teams),rewards:team=>offers(team).map(({order})=>rewardFor(order)),
  preview:(team,reward)=>pick(team,reward,'preview').result,start}
}

export function startQuery(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['dashboard','reward','rules','team']))
  throw Error('Neplatný záznam piateho boja')
 return prepareQuery(record.dashboard).start(record.team,record.reward)
}
