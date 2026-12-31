// Shared B5 choice after ordinary victories. Explicit null is
// valid only for a legal party with no eligible orders at that stop.
import {isDeepStrictEqual as same} from 'node:util'
import {partyOptions} from './b3-parties.mjs'
import {prepareTeam,rewardOptions} from './b5/rewards.mjs'
import {dealModel} from './b7-model-entry.mjs'
import {rewardFor} from './b7-inbox-entry.mjs'

export function prepareChoiceEntry({economy,route},after,maxHp,opening){
 // The route ends after seven rescues, but victory numbers keep advancing.
 const teams=partyOptions(route,Math.min(after,route.length),{health:economy.health}).map(t=>t.members)
 function offers(team){
  if(!Array.isArray(team)||team.length!==3||!teams.some(ids=>ids.every(id=>team.includes(id))))
   throw Error('Neplatná zostava')
  const {boss,options,reason}=rewardOptions(economy,team)
  if(boss!==after||(!options.length&&reason!=='no-eligible-card'))throw Error('Chýba odmena po výhre')
  return options
 }
 function pick(team,reward,type){
  const options=offers(team)
  const found=options.find(({order})=>same(rewardFor(order),reward))
  if(!found&&(options.length||reward!==null))throw Error('Neplatná odmena')
  const paid=prepareTeam(economy,{type,campaignNo:economy.campaignNo,boss:after,
   roster:'model',team,orders:found?[found.order]:[]})
  if(!paid.result)throw Error('B5 · '+paid.reason)
  return paid
 }
 function start(team,reward){
  const paid=pick(team,reward,'confirm')
  const {state:attempt,result}=dealModel(paid.state,after+1,maxHp)
  return {route:[...route],plan:paid.result,attempt,ticket:result.ticket,...opening(result)}
 }
 return {teams:structuredClone(teams),rewards:team=>offers(team).map(({order})=>rewardFor(order)),
  preview:(team,reward)=>pick(team,reward,'preview').result,start}
}
